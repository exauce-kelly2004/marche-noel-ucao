"use client";

import Image from "next/image";
import { useActionState } from "react";
import { PasswordInput } from "@/components/admin/ui";
import { login } from "../actions";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <main className="flex min-h-screen items-center justify-center bg-ink px-5 py-10">
      <form action={action} className="w-full max-w-[420px] rounded-[20px] bg-white p-8 lg:p-10">
        <Image src="/brand/logo-ucao-couleur.png" alt="Logo UCAO-UUC" width={120} height={92} className="mb-5 h-[52px] w-auto" priority />
        <p className="kick !mb-2">Espace admin</p>
        <h1 className="mb-7 mt-0 font-serif text-[32px] font-medium">Marché de Noël</h1>
        <label className="label mb-4">E-mail<input className="field" name="email" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required /></label>
        <label className="label mb-5" htmlFor="admin-password">Mot de passe
          <PasswordInput id="admin-password" className="field" name="password" autoComplete="current-password" />
        </label>
        {state?.error && <p className="mb-4 mt-0 rounded-[10px] bg-red-50 px-4 py-3 text-[14px] font-bold text-red" role="alert">{state.error}</p>}
        <button type="submit" disabled={pending} className="btn btn-red h-[54px] w-full rounded-full border-0 text-[16px] font-bold disabled:opacity-60">{pending ? "Connexion…" : "Se connecter"}</button>
        <p className="mb-0 mt-5 text-center text-[13px] text-ink-2">Compte unique réservé à l&apos;organisation.</p>
      </form>
    </main>
  );
}
