"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";

export default function Register() {
  const r = useRouter();
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setLoading(true);
    const res = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password }) });
    if (!res.ok) { const j = await res.json().catch(() => ({})); setErr(j.error || "Erreur"); setLoading(false); return; }
    await signIn("credentials", { email, password, redirect: false });
    r.push("/dashboard");
  }
  return (
    <main className="min-h-screen grid place-items-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-white rounded-2xl border border-black/5 shadow-sm p-7">
        <div className="mb-6"><BrandLogo /></div>
        <h1 className="font-display text-2xl font-bold mb-1">Créer un compte</h1>
        <p className="text-sm text-ink/60 mb-5">Tes CV seront sauvegardés et accessibles partout.</p>
        {err && <div className="mb-3 text-sm text-red-600 bg-red-50 rounded-lg p-2">{err}</div>}
        <label className="lbl">Nom</label>
        <input className="inp mb-3" value={name} onChange={(e) => setName(e.target.value)} required />
        <label className="lbl">Email</label>
        <input className="inp mb-3" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label className="lbl">Mot de passe (8+ caractères)</label>
        <input className="inp mb-5" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
        <button disabled={loading} className="w-full py-2.5 rounded-xl bg-brand text-white font-semibold disabled:opacity-60">
          {loading ? "Création…" : "Créer mon compte"}
        </button>
        <p className="text-sm text-center mt-4 text-ink/60">Déjà inscrit ? <Link href="/login" className="text-brand font-semibold">Se connecter</Link></p>
      </form>
    </main>
  );
}
