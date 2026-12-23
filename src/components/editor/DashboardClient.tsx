"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { paletteById, TEMPLATES } from "@/lib/palettes";
import BrandLogo from "@/components/BrandLogo";

interface Item { id: string; title: string; template: string; palette: string; updatedAt: string }

export default function DashboardClient({ name, cvs }: { name: string; cvs: Item[] }) {
  const r = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState(cvs);
  const [busy, setBusy] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importBusy, setImportBusy] = useState(false);
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState("");

  async function create() {
    setBusy(true);
    const res = await fetch("/api/cvs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: "Mon CV" }) });
    setBusy(false);
    if (res.ok) { const cv = await res.json(); r.push(`/editor/${cv.id}`); }
  }
  async function addFranck() {
    setBusy(true);
    const res = await fetch("/api/cvs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ preset: "franck" }) });
    setBusy(false);
    if (res.ok) { const cv = await res.json(); r.push(`/editor/${cv.id}`); }
  }
  async function remove(id: string) {
    if (!confirm("Supprimer ce CV ?")) return;
    const res = await fetch(`/api/cvs/${id}`, { method: "DELETE" });
    if (res.ok) setItems((x) => x.filter((c) => c.id !== id));
  }
  async function importCv(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setImportError("");

    const file = fileRef.current?.files?.[0];
    if (!file && !importText.trim()) {
      setImportError("Ajoute un fichier ou colle le texte du CV.");
      return;
    }

    setImportBusy(true);
    const fd = new FormData();
    if (file) fd.append("file", file);
    if (importText.trim()) fd.append("text", importText.trim());

    const res = await fetch("/api/cvs/import", { method: "POST", body: fd });
    setImportBusy(false);

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      if (body?.error) setImportError(body.error);
      else setImportError(`Import impossible (HTTP ${res.status}). Vérifie la console serveur pour le détail.`);
      return;
    }

    const cv = await res.json();
    r.push(`/editor/${cv.id}`);
  }

  return (
    <main className="min-h-screen">
      <header className="flex items-center justify-between px-7 py-4 border-b border-black/5 bg-white/70">
        <BrandLogo />
        <div className="flex items-center gap-4 text-sm">
          <span className="text-ink/60">Bonjour, {name || "vous"}</span>
          <button onClick={() => signOut({ callbackUrl: "/" })} className="px-3 py-1.5 rounded-lg hover:bg-black/5">Déconnexion</button>
        </div>
      </header>

      <section className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-3xl font-bold">Mes CV</h1>
          <div className="flex items-center gap-2">
            <button onClick={() => setImportOpen((x) => !x)} className="px-4 py-2.5 rounded-xl bg-white border border-black/10 font-semibold shadow-sm">
              Importer
            </button>
            <button onClick={addFranck} disabled={busy} className="px-4 py-2.5 rounded-xl bg-white border border-black/10 font-semibold shadow-sm disabled:opacity-60">
              Charger CV Franck
            </button>
            <button onClick={create} disabled={busy} className="px-5 py-2.5 rounded-xl bg-brand text-white font-semibold shadow-lg shadow-brand/30 disabled:opacity-60">
              + Nouveau CV
            </button>
          </div>
        </div>

        {importOpen && (
          <form onSubmit={importCv} className="mb-6 bg-white rounded-2xl border border-black/5 p-5 shadow-sm">
            <div className="grid md:grid-cols-[260px_1fr_auto] gap-3 items-start">
              <div>
                <label className="lbl">Fichier</label>
                <input ref={fileRef} type="file" accept=".pdf,.docx,.txt,.json,application/pdf,text/plain,application/json,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="text-sm max-w-full" />
                <p className="text-xs text-ink/45 mt-2">PDF, DOCX, TXT ou JSON CVForge.</p>
              </div>
              <div>
                <label className="lbl">Ou texte du CV</label>
                <textarea value={importText} onChange={(e) => setImportText(e.target.value)} className="inp min-h-[88px]" placeholder="Colle ici le contenu d'un CV existant." />
                {importError && <p className="text-xs text-red-600 mt-2">{importError}</p>}
              </div>
              <button disabled={importBusy} className="md:mt-5 px-4 py-2.5 rounded-xl bg-ink text-white font-semibold disabled:opacity-60">
                {importBusy ? "Import..." : "Creer"}
              </button>
            </div>
          </form>
        )}

        {items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-black/5 p-12 text-center text-ink/60">
            Aucun CV pour l&apos;instant. Clique sur « Nouveau CV » pour commencer.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((c) => {
              const pal = paletteById(c.palette);
              const tpl = TEMPLATES.find((t) => t.id === c.template);
              return (
                <div key={c.id} className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden">
                  <div className="h-24" style={{ background: `linear-gradient(120deg, ${pal.dark}, ${pal.accent})` }} />
                  <div className="p-4">
                    <div className="font-semibold truncate">{c.title}</div>
                    <div className="text-xs text-ink/50 mt-0.5">{tpl?.name} · {pal.name}</div>
                    <div className="flex gap-2 mt-4 text-sm">
                      <button onClick={() => r.push(`/editor/${c.id}`)} className="flex-1 py-2 rounded-lg bg-ink text-white font-medium">Ouvrir</button>
                      <a href={`/api/cvs/${c.id}/pdf`} className="py-2 px-3 rounded-lg bg-black/5 font-medium">PDF</a>
                      <a href={`/api/cvs/${c.id}/word`} className="py-2 px-3 rounded-lg bg-black/5 font-medium">Word</a>
                      <button onClick={() => remove(c.id)} className="py-2 px-3 rounded-lg bg-red-50 text-red-600 font-medium">✕</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
