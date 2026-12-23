"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";

export default function Login() {
  const r = useRouter();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setLoading(true);
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (res?.error) setErr("Email ou mot de passe incorrect.");
    else r.push("/dashboard");
  }
  return (
    <main className="min-h-screen grid place-items-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-white rounded-2xl border border-black/5 shadow-sm p-7">
        <div className="mb-6"><BrandLogo /></div>
        <h1 className="font-display text-2xl font-bold mb-1">Connexion</h1>
        <p className="text-sm text-ink/60 mb-5">Accède à tes CV enregistrés.</p>
        {err && <div className="mb-3 text-sm text-red-600 bg-red-50 rounded-lg p-2">{err}</div>}
        <label className="lbl">Email</label>
        <input className="inp mb-3" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label className="lbl">Mot de passe</label>
        <input className="inp mb-5" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button disabled={loading} className="w-full py-2.5 rounded-xl bg-brand text-white font-semibold disabled:opacity-60">
          {loading ? "Connexion…" : "Se connecter"}
        </button>
        <p className="text-sm text-center mt-4 text-ink/60">Pas de compte ? <Link href="/register" className="text-brand font-semibold">Créer un compte</Link></p>
      </form>
    </main>
  );
}
