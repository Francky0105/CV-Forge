"use client";
import CVRenderer from "@/components/cv/CVRenderer";
import { DOMAINS, paletteById, PALETTES, TEMPLATES } from "@/lib/palettes";
import type { CVData, TemplateId } from "@/lib/types";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

type Props = { id: string; initialTitle: string; initialTemplate: TemplateId; initialPalette: string; initialData: CVData };

export default function Editor({ id, initialTitle, initialTemplate, initialPalette, initialData }: Props) {
  const r = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [template, setTemplate] = useState<TemplateId>(initialTemplate);
  const [palette, setPalette] = useState(initialPalette);
  const [d, setD] = useState<CVData>(() => ({
    ...initialData,
    certifications: initialData.certifications ?? [],
    projects: initialData.projects ?? [],
    skillGroups: (initialData.skillGroups ?? []).map(g => ({ level: "", ...g })),
  }));
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [tab, setTab] = useState<"form" | "preview">("form");
  const first = useRef(true);

  /* ---------- sauvegarde auto (debounce) ---------- */
  const save = useCallback(async () => {
    setStatus("saving");
    await fetch(`/api/cvs/${id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, template, palette, data: d }),
    });
    setStatus("saved");
  }, [id, title, template, palette, d]);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setStatus("saving");
    const t = setTimeout(save, 800);
    return () => clearTimeout(t);
  }, [title, template, palette, d, save]);

  async function exportPdf() {
    await save();
    window.open(`/api/cvs/${id}/pdf`, "_blank");
  }
  async function exportWord() {
    await save();
    window.open(`/api/cvs/${id}/word`, "_blank");
  }

  /* ---------- helpers d'édition ---------- */
  const set = (p: Partial<CVData>) => setD((x) => ({ ...x, ...p }));
  const setArr = <K extends keyof CVData>(key: K, idx: number, val: any) =>
    setD((x) => { const a = [...(x[key] as any[])]; a[idx] = { ...a[idx], ...val }; return { ...x, [key]: a } as CVData; });
  const addArr = <K extends keyof CVData>(key: K, item: any) =>
    setD((x) => ({ ...x, [key]: [...(x[key] as any[]), item] } as CVData));
  const delArr = <K extends keyof CVData>(key: K, idx: number) =>
    setD((x) => ({ ...x, [key]: (x[key] as any[]).filter((_, i) => i !== idx) } as CVData));

  function pickDomain(domId: string) {
    const dom = DOMAINS.find((x) => x.id === domId)!;
    setD((x) => ({ ...x, domain: dom.id, title: (!x.title || DOMAINS.some((q) => q.title === x.title)) ? dom.title : x.title }));
    setPalette(dom.pal); setTemplate(dom.tpl as TemplateId);
  }
  function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    const rd = new FileReader(); rd.onload = () => set({ photo: rd.result as string }); rd.readAsDataURL(f);
  }

  /* ---------- mise à l'échelle de l'aperçu ---------- */
  const frameRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [pageH, setPageH] = useState(1123);
  useLayoutEffect(() => {
    const fit = () => {
      const w = frameRef.current?.clientWidth ?? 794;
      const s = Math.min((w - 4) / 794, 1);
      setScale(s);
      if (pageRef.current) setPageH(pageRef.current.offsetHeight * s);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  });

  const meta = TEMPLATES.find((t) => t.id === template);

  return (
    <div className="min-h-screen">
      {/* header */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-3 px-5 py-3 bg-ink text-[#f6f2ea] border-b border-white/10">
        <div className="flex items-center gap-3 min-w-0">
          <button onClick={() => r.push("/dashboard")} className="text-sm px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20">← Mes CV</button>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="bg-transparent border-b border-white/20 px-1 py-1 text-sm font-semibold focus:outline-none focus:border-brand min-w-0" />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-white/50">{status === "saving" ? "Enregistrement…" : status === "saved" ? "Enregistré ✓" : ""}</span>
          <button onClick={exportPdf} className="text-sm px-4 py-2 rounded-lg bg-brand text-white font-semibold">⤓ PDF</button>
          <button onClick={exportWord} className="text-sm px-4 py-2 rounded-lg bg-white/10 text-white font-semibold">Word</button>
        </div>
      </header>

      {/* tabs mobile */}
      <div className="lg:hidden sticky top-[52px] z-30 flex bg-[#efece4] border-b border-black/10">
        <button onClick={() => setTab("form")} className={`flex-1 py-3 text-sm font-bold ${tab === "form" ? "text-ink shadow-[inset_0_-2px_0] shadow-brand" : "text-ink/40"}`}>✎ Éditer</button>
        <button onClick={() => setTab("preview")} className={`flex-1 py-3 text-sm font-bold ${tab === "preview" ? "text-ink shadow-[inset_0_-2px_0] shadow-brand" : "text-ink/40"}`}>◉ Aperçu</button>
      </div>

      <div className="grid lg:grid-cols-[minmax(360px,440px)_1fr]">
        {/* ---------- FORM ---------- */}
        <div className={`${tab === "preview" ? "hidden" : ""} lg:block p-5 lg:max-h-[calc(100vh-57px)] lg:overflow-y-auto border-r border-black/10`}>
          <Section n={1} title="Identité & photo">
            <Field label="Nom complet" value={d.fullName} onChange={(v) => set({ fullName: v })} ph="Prénoms et nom" />
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="lbl">Nom de famille en MAJ.</label>
                <label className="flex items-center gap-2 text-xs font-medium mt-1.5">
                  <input type="checkbox" checked={d.surnameCaps} onChange={(e) => set({ surnameCaps: e.target.checked })} /> Activer
                </label>
              </div>
              <Field label="Nb. mots du nom" value={String(d.surnameWords)} onChange={(v) => set({ surnameWords: parseInt(v) || 1 })} ph="1 ou 2" />
            </div>
            <Field label="Intitulé de poste" value={d.title} onChange={(v) => set({ title: v })} ph="ex. Développeur Full Stack" />
            <label className="lbl mt-3">Photo {meta && !meta.usesPhoto && <span className="text-ink/40">(le modèle « {meta.name} » ne l&apos;affiche pas)</span>}</label>
            <input type="file" accept="image/*" onChange={onPhoto} className="text-sm" />
            {d.photo && <button onClick={() => set({ photo: "" })} className="block mt-2 text-xs text-brand">Retirer la photo</button>}
          </Section>

          <Section n={2} title="Coordonnées">
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Ville / Pays" value={d.location} onChange={(v) => set({ location: v })} ph="Douala, Cameroun" />
              <Field label="Téléphone" value={d.phone} onChange={(v) => set({ phone: v })} ph="+237 ..." />
            </div>
            <Field label="Email" value={d.email} onChange={(v) => set({ email: v })} ph="vous@email.com" />
            <label className="lbl mt-1">Liens</label>
            {d.links.map((k, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2 mb-2">
                <input className="inp" value={k.label} onChange={(e) => setArr("links", i, { label: e.target.value })} placeholder="GitHub" />
                <input className="inp" value={k.value} onChange={(e) => setArr("links", i, { value: e.target.value })} placeholder="github.com/..." />
                <button onClick={() => delArr("links", i)} className="w-9 rounded-lg bg-red-50 text-red-600">✕</button>
              </div>
            ))}
            <AddBtn onClick={() => addArr("links", { label: "", value: "" })}>+ Ajouter un lien</AddBtn>
          </Section>

          <Section n={3} title="Profil / accroche">
            <textarea className="inp min-h-[68px]" value={d.summary} onChange={(e) => set({ summary: e.target.value })} placeholder="Qui vous êtes, ce que vous savez faire, ce que vous cherchez." />
          </Section>

          <Section n={4} title="Expériences">
            {d.experiences.map((e, i) => (
              <Card key={i} onDel={() => delArr("experiences", i)}>
                <Field label="Poste" value={e.role} onChange={(v) => setArr("experiences", i, { role: v })} ph="Développeur Full Stack" />
                <Field label="Entreprise" value={e.org} onChange={(v) => setArr("experiences", i, { org: v })} ph="Nom de l'entreprise" />
                <div className="grid grid-cols-2 gap-2.5">
                  <Field label="Début" value={e.start} onChange={(v) => setArr("experiences", i, { start: v })} ph="Juil. 2024" />
                  <Field label="Fin" value={e.end} onChange={(v) => setArr("experiences", i, { end: v })} ph="Sept. 2024" />
                </div>
                <label className="flex items-center gap-2 text-xs font-medium mt-1.5">
                  <input type="checkbox" checked={e.current} onChange={(ev) => setArr("experiences", i, { current: ev.target.checked })} /> Poste actuel
                </label>
                <label className="lbl mt-2.5">Réalisations (une par ligne)</label>
                <textarea className="inp min-h-[64px]" value={e.bullets.join("\n")} onChange={(ev) => setArr("experiences", i, { bullets: ev.target.value.split("\n") })} placeholder="Une réalisation concrète par ligne." />
              </Card>
            ))}
            <AddBtn onClick={() => addArr("experiences", { role: "", org: "", start: "", end: "", current: false, bullets: [""] })}>+ Ajouter une expérience</AddBtn>
          </Section>

          <Section n={5} title="Formation">
            {d.education.map((e, i) => (
              <Card key={i} onDel={() => delArr("education", i)}>
                <Field label="Diplôme / niveau" value={e.degree} onChange={(v) => setArr("education", i, { degree: v })} ph="Génie Logiciel" />
                <Field label="Établissement" value={e.school} onChange={(v) => setArr("education", i, { school: v })} ph="École / Université" />
                <div className="grid grid-cols-2 gap-2.5">
                  <Field label="Début" value={e.start} onChange={(v) => setArr("education", i, { start: v })} ph="2021" />
                  <Field label="Fin" value={e.end} onChange={(v) => setArr("education", i, { end: v })} ph="présent" />
                </div>
              </Card>
            ))}
            <AddBtn onClick={() => addArr("education", { degree: "", school: "", start: "", end: "", note: "" })}>+ Ajouter une formation</AddBtn>
          </Section>

          <Section n={6} title="Compétences">
            {d.skillGroups.map((g, i) => (
              <Card key={i} onDel={() => delArr("skillGroups", i)}>
                <Field label="Catégorie" value={g.label} onChange={(v) => setArr("skillGroups", i, { label: v })} ph="Front-end" />
                <Field label="Compétences (séparées par des virgules)" value={g.items} onChange={(v) => setArr("skillGroups", i, { items: v })} ph="HTML, CSS, React" />
                <div className="field mb-0">
                  <label className="lbl">Niveau (visible dans le modèle Classic)</label>
                  <select className="inp" value={g.level ?? ""} onChange={(e) => setArr("skillGroups", i, { level: e.target.value })}>
                    <option value="">Non précisé</option>
                    <option value="Débutant">Débutant</option>
                    <option value="Intermédiaire">Intermédiaire</option>
                    <option value="Expert">Expert</option>
                  </select>
                </div>
              </Card>
            ))}
            <AddBtn onClick={() => addArr("skillGroups", { label: "", items: "" })}>+ Ajouter une catégorie</AddBtn>
          </Section>

          <Section n={7} title="Certifications (optionnel)">
            {d.certifications.map((c, i) => (
              <Card key={i} onDel={() => delArr("certifications", i)}>
                <Field label="Intitulé" value={c.name} onChange={(v) => setArr("certifications", i, { name: v })} ph="ex. Google UX Design" />
                <div className="grid grid-cols-2 gap-2.5">
                  <Field label="Organisme" value={c.issuer} onChange={(v) => setArr("certifications", i, { issuer: v })} ph="Google / Coursera" />
                  <Field label="Année" value={c.year} onChange={(v) => setArr("certifications", i, { year: v })} ph="2023" />
                </div>
              </Card>
            ))}
            <AddBtn onClick={() => addArr("certifications", { name: "", issuer: "", year: "" })}>+ Ajouter une certification</AddBtn>
          </Section>

          <Section n={8} title="Projets (optionnel)">
            {d.projects.map((p, i) => (
              <Card key={i} onDel={() => delArr("projects", i)}>
                <Field label="Nom du projet" value={p.name} onChange={(v) => setArr("projects", i, { name: v })} ph="ex. Dashboard analytique" />
                <Field label="Technologies" value={p.tech} onChange={(v) => setArr("projects", i, { tech: v })} ph="React, Node.js, PostgreSQL" />
                <label className="lbl mt-2">Description</label>
                <textarea className="inp min-h-[56px]" value={p.description} onChange={(e) => setArr("projects", i, { description: e.target.value })} placeholder="Décrire le projet en 1-2 phrases." />
              </Card>
            ))}
            <AddBtn onClick={() => addArr("projects", { name: "", description: "", tech: "" })}>+ Ajouter un projet</AddBtn>
          </Section>

          <Section n={9} title="Langues">
            {d.languages.map((l, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2 mb-2">
                <input className="inp" value={l.name} onChange={(e) => setArr("languages", i, { name: e.target.value })} placeholder="Français" />
                <input className="inp" value={l.level} onChange={(e) => setArr("languages", i, { level: e.target.value })} placeholder="courant" />
                <button onClick={() => delArr("languages", i)} className="w-9 rounded-lg bg-red-50 text-red-600">✕</button>
              </div>
            ))}
            <AddBtn onClick={() => addArr("languages", { name: "", level: "" })}>+ Ajouter une langue</AddBtn>
          </Section>

          <Section n={10} title="Centres d'intérêt">
            <Field label="Séparés par des points / virgules" value={d.interests} onChange={(v) => set({ interests: v })} ph="Football · Lecture · Voyage" />
          </Section>
        </div>

        {/* ---------- PREVIEW ---------- */}
        <div className={`${tab === "form" ? "hidden" : ""} lg:block lg:sticky lg:top-[57px] lg:h-[calc(100vh-57px)] flex flex-col bg-[#e8e5dd]`}>
          <div className="p-4 border-b border-black/10 bg-[#efece4] space-y-3">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-ink/50 w-16">Domaine</span>
              <select value={d.domain} onChange={(e) => pickDomain(e.target.value)} className="inp max-w-[280px] flex-1">
                {DOMAINS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-ink/50 w-16">Modèle</span>
              <div className="flex gap-2 flex-wrap flex-1">
                {TEMPLATES.map((t) => (
                  <button key={t.id} onClick={() => setTemplate(t.id)} title={t.blurb}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border-2 ${template === t.id ? "border-ink bg-white" : "border-transparent bg-white/70"}`}>
                    {t.name}{t.id.startsWith("ats") && <span className="ml-1.5 text-[9px] uppercase tracking-wide text-emerald-700">Texte simple</span>}
                  </button>
                ))}
              </div>
            </div>
            <p className="pl-[4.5rem] text-[10px] text-ink/50">Les modèles ATS privilégient une lecture linéaire. La couleur reste décorative et ne change pas l’analyse automatique.</p>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-ink/50 w-16">Couleur</span>
              <div className="flex gap-2 flex-wrap flex-1">
                {PALETTES.map((p) => (
                  <button key={p.id} onClick={() => setPalette(p.id)} title={p.name}
                    className={`w-7 h-7 rounded-full ${palette === p.id ? "ring-2 ring-ink ring-offset-1" : ""}`}
                    style={{ background: `linear-gradient(135deg, ${p.soft} 0 58%, ${p.accent} 58% 82%, ${p.dark} 82%)` }} />
                ))}
              </div>
            </div>
          </div>

          <div ref={frameRef} className="flex-1 overflow-auto p-6 flex justify-center">
            <div style={{ width: 794 * scale, height: pageH }}>
              <div ref={pageRef} style={{ width: 794, transform: `scale(${scale})`, transformOrigin: "top left", boxShadow: "0 10px 40px rgba(0,0,0,.18)" }}>
                <CVRenderer data={d} template={template} palette={paletteById(palette)} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- petits composants de formulaire ---------- */
function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-black/10 rounded-2xl p-4 mb-4">
      <div className="flex items-center gap-2.5 mb-3.5">
        <span className="font-display text-[13px] font-semibold text-white bg-ink w-6 h-6 rounded-md grid place-items-center">{n}</span>
        <h2 className="text-[14.5px] font-bold">{title}</h2>
      </div>
      {children}
    </div>
  );
}
function Field({ label, value, onChange, ph }: { label: string; value: string; onChange: (v: string) => void; ph?: string }) {
  return (
    <div className="mb-3">
      <label className="lbl">{label}</label>
      <input className="inp" value={value} onChange={(e) => onChange(e.target.value)} placeholder={ph} />
    </div>
  );
}
function Card({ children, onDel }: { children: React.ReactNode; onDel: () => void }) {
  return (
    <div className="relative border border-black/10 rounded-xl p-3.5 mb-3 bg-[#fcfbf8]">
      <button onClick={onDel} className="absolute top-2 right-2 w-6 h-6 rounded-md bg-[#f0e7df] text-[#9a5a2a] font-bold">✕</button>
      {children}
    </div>
  );
}
function AddBtn({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return <button onClick={onClick} className="w-full border-[1.5px] border-dashed border-black/15 rounded-xl py-2.5 text-[12.5px] font-semibold text-[#7a5a30] hover:border-brand hover:text-brand">{children}</button>;
}
