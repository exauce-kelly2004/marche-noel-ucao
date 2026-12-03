"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActionState, useRef, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { compressImage } from "@/lib/image-client";

const NAV: [string, string][] = [
  ["/admin", "Tableau de bord"],
  ["/admin/stands", "Stands"],
  ["/admin/billetterie", "Billetterie"],
  ["/admin/scan", "Contrôle d’entrée"],
  ["/admin/paiements", "Paiements"],
  ["/admin/programme", "Programme"],
  ["/admin/sponsors", "Sponsors"],
  ["/admin/contenus", "Affiche & contenus"],
  ["/admin/parametres", "Paramètres"],
];

export function AdminNav({ badges }: { badges: Record<string, number> }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Administration" className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
      {NAV.map(([href, label]) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className={`flex flex-none items-center gap-[10px] rounded-[10px] px-3 py-[11px] text-[14px] font-semibold hover:text-white ${active ? "bg-white/10 text-white" : "text-white/[.72]"}`}>
            <span className={`h-2 w-2 rounded-full ${active ? "bg-red" : "bg-transparent"}`} />
            {label}
            {badges[href] !== undefined && <span className="ml-auto pl-2 text-[12px] text-white/55">{badges[href]}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

/** Bouton d'envoi qui se désactive pendant l'action serveur. */
export function Submit({ children, className = "", confirm }: { children: ReactNode; className?: string; confirm?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} onClick={(e) => { if (confirm && !window.confirm(confirm)) e.preventDefault(); }}
      className={`inline-flex h-10 items-center rounded-[10px] border-0 px-4 text-[14px] font-bold disabled:opacity-50 ${className || "bg-red text-white"}`}>
      {pending ? "…" : children}
    </button>
  );
}

/** Interrupteur (role="switch") relié à une Server Action. */
export function Switch({ label, on, action, name }: { label: string; on: boolean; action: (fd: FormData) => Promise<void>; name: string }) {
  return (
    <form action={action} className="flex items-center justify-between gap-3 border-t border-[#F1E9E4] py-3">
      <input type="hidden" name="key" value={name} />
      <span className="text-[14px] font-semibold">{label}</span>
      <SwitchButton label={label} on={on} />
    </form>
  );
}
function SwitchButton({ label, on }: { label: string; on: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" role="switch" aria-checked={on} aria-label={label} disabled={pending}
      className={`relative h-[26px] w-[46px] flex-none rounded-full border-0 p-0 transition-colors disabled:opacity-60 ${on ? "bg-red" : "bg-[#D9CFCA]"}`}>
      <span className={`absolute top-[3px] h-5 w-5 rounded-full bg-white transition-[left] duration-200 ${on ? "left-[23px]" : "left-[3px]"}`} />
    </button>
  );
}

/** Envoi d'un fichier vers /api/upload ; l'URL obtenue est placée dans un champ caché du formulaire. */
export function UploadField({ name, label, initial = "", accept = "image/png,image/jpeg,image/webp", compress = true }: { name: string; label: string; initial?: string; accept?: string; compress?: boolean }) {
  const [url, setUrl] = useState(initial);
  const [state, setState] = useState("");
  const input = useRef<HTMLInputElement>(null);
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setState("Envoi…");
    try {
      const isImage = file.type.startsWith("image/");
      // Les logos PNG gardent leur transparence ; les photos sont compressées en WebP.
      const blob = isImage && compress && file.type !== "image/png" ? await compressImage(file, 2000, 0.9) : file;
      const fd = new FormData();
      fd.append("file", new File([blob], file.name, { type: blob.type || file.type }));
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || "Envoi impossible.");
      setUrl(data.url);
      setState("Fichier envoyé ✓ — pensez à enregistrer.");
    } catch (err) {
      setState(err instanceof Error ? err.message : "Envoi impossible.");
    }
    if (input.current) input.current.value = "";
  }
  return (
    <div className="flex flex-col gap-[6px] text-[12px] text-ink-2">
      <span>{label}</span>
      <input type="hidden" name={name} value={url} />
      <div className="flex items-center gap-3">
        {url && !url.endsWith(".pdf") && <img src={url} alt="" className="h-12 w-12 flex-none rounded-[8px] border border-line bg-white object-contain" />}
        {url && url.endsWith(".pdf") && <a href={url} target="_blank" rel="noopener noreferrer" className="text-[13px] font-bold">PDF actuel</a>}
        <input ref={input} type="file" accept={accept} onChange={onFile} className="max-w-full text-[13px] text-ink" />
        {url && <button type="button" onClick={() => { setUrl(""); setState(""); }} className="border-0 bg-transparent text-[13px] font-bold text-ink-2 underline">Retirer</button>}
      </div>
      {state && <span role="status" className="text-[12px] font-bold text-ink">{state}</span>}
    </div>
  );
}

/** Changement de l'e-mail de connexion et du mot de passe par l'administrateur lui-même. */
export function CredentialsForm({ email, action }: { email: string; action: (prev: { error?: string; ok?: boolean } | null, fd: FormData) => Promise<{ error?: string; ok?: boolean } | null> }) {
  const [state, formAction, pending] = useActionState(action, null);
  const inp = "h-10 w-full rounded-[8px] border border-field bg-white px-[10px] text-[14px] font-medium text-ink focus:border-red focus:outline-none";
  const lab = "flex flex-col gap-[6px] text-[12px] text-ink-2";
  return (
    <form action={formAction} className="grid grid-cols-1 gap-3 sm:grid-cols-2" autoComplete="off">
      <label className={`${lab} sm:col-span-2`}>E-mail de connexion<input className={inp} name="email" type="email" defaultValue={email} required autoComplete="username" /></label>
      <label className={`${lab} sm:col-span-2`}>Mot de passe actuel<input className={inp} name="current" type="password" required autoComplete="current-password" /></label>
      <label className={lab}>Nouveau mot de passe (12 caractères min.)<input className={inp} name="next" type="password" required minLength={12} autoComplete="new-password" /></label>
      <label className={lab}>Confirmer le nouveau mot de passe<input className={inp} name="confirm" type="password" required minLength={12} autoComplete="new-password" /></label>
      {state?.error && <p className="m-0 rounded-[10px] bg-red-50 px-4 py-3 text-[14px] font-bold text-red sm:col-span-2" role="alert">{state.error}</p>}
      {state?.ok && <p className="m-0 rounded-[10px] bg-success-bg px-4 py-3 text-[14px] font-bold text-success sm:col-span-2" role="status">Identifiants modifiés. Les autres appareils connectés ont été déconnectés.</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="inline-flex h-10 items-center rounded-[10px] border-0 bg-red px-4 text-[14px] font-bold text-white disabled:opacity-50">{pending ? "…" : "Modifier mes identifiants"}</button>
      </div>
    </form>
  );
}
