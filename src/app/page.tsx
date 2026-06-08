import Link from "next/link";
import { TEMPLATES } from "@/lib/palettes";

export default function Landing() {
  return (
    <main className="min-h-screen">
      <header className="flex items-center justify-between px-7 py-4">
        <span className="font-display text-2xl font-bold">CV<span className="text-brand italic">Forge</span></span>
        <nav className="flex gap-3 text-sm">
          <Link href="/login" className="px-4 py-2 rounded-lg hover:bg-black/5">Connexion</Link>
          <Link href="/register" className="px-4 py-2 rounded-lg bg-ink text-white font-semibold">Créer un compte</Link>
        </nav>
      </header>

      <section className="max-w-5xl mx-auto px-6 pt-16 pb-10 text-center">
        <h1 className="font-display text-5xl md:text-6xl font-bold leading-[1.05] tracking-tight">
          Des CV qui ont du <span className="text-brand italic">caractère</span>.
        </h1>
        <p className="mt-6 text-lg text-ink/70 max-w-2xl mx-auto">
          Crée, personnalise et gère des CV au design soigné — bandeaux colorés, timelines,
          typographies travaillées — adaptés à ton domaine. Tes données sont enregistrées sur ton compte.
        </p>
        <div className="mt-8 flex gap-3 justify-center">
          <Link href="/register" className="px-6 py-3 rounded-xl bg-brand text-white font-semibold shadow-lg shadow-brand/30">Commencer gratuitement</Link>
          <Link href="/login" className="px-6 py-3 rounded-xl bg-white border border-black/10 font-semibold">J&apos;ai déjà un compte</Link>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24">
        <h2 className="text-center text-sm uppercase tracking-widest text-ink/50 font-bold mb-6">8 modèles, une douzaine de palettes</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {TEMPLATES.map((t) => (
            <div key={t.id} className="bg-white rounded-2xl border border-black/5 p-5 shadow-sm">
              <div className="font-geo font-bold">{t.name}</div>
              <p className="text-xs text-ink/60 mt-1 leading-relaxed">{t.blurb}</p>
              <span className="inline-block mt-3 text-[10px] uppercase tracking-wide font-bold px-2 py-1 rounded bg-black/5">
                {t.usesPhoto ? "avec photo" : "sans photo"}
              </span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
