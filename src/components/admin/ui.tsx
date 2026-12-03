"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActionState, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { compressImage } from "@/lib/image-client";

const NAV: [string, string][] = [
  ["/admin", "Tableau de bord"],
  ["/admin/stands", "Stands"],
  ["/admin/sponsors", "Sponsors"],
  ["/admin/contenus", "Textes & FAQ"],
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
            className={`flex flex-none items-center gap-[10px] rounded-full px-4 py-[11px] text-[14px] font-semibold transition-colors ${active ? "bg-white text-red hover:text-red" : "text-white/85 hover:bg-white/10 hover:text-white"}`}>
            <span className={`h-2 w-2 rounded-full ${active ? "bg-red" : "bg-white/30"}`} />
            {label}
            {badges[href] !== undefined && <span className={`ml-auto pl-2 text-[12px] ${active ? "text-red/70" : "text-white/70"}`}>{badges[href]}</span>}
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

/** Envoi d'un fichier vers /api/admin/upload ; l'URL obtenue est placée dans un champ caché du formulaire. */
export function UploadField({ name, label, initial = "", accept = "image/jpeg,image/png,image/webp", compress = true }: { name: string; label: string; initial?: string; accept?: string; compress?: boolean }) {
  const inputId = useId();
  const [url, setUrl] = useState(initial);
  const [filePreview, setFilePreview] = useState<{ url: string; isImage: boolean } | null>(null);
  const [state, setState] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const isImageUpload = !accept.includes("application/pdf");
  const acceptedFormats = accept
    .split(",")
    .map((type) => type.trim().replace("image/jpeg", "JPG").replace("image/png", "PNG").replace("image/webp", "WEBP").replace("application/pdf", "PDF"))
    .filter((type) => !type.startsWith("image/"));
  useEffect(() => {
    if (!filePreview) return;
    return () => URL.revokeObjectURL(filePreview.url);
  }, [filePreview]);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const isImage = file.type.startsWith("image/");
    setFilePreview({ url: URL.createObjectURL(file), isImage });
    setState("Envoi…");
    try {
      // Les logos PNG gardent leur transparence ; les photos sont compressées en WebP.
      const blob = isImage && compress && file.type !== "image/png" ? await compressImage(file, 2000, 0.9) : file;
      const fd = new FormData();
      fd.append("file", new File([blob], file.name, { type: blob.type || file.type }));
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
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
      <input id={inputId} ref={input} type="file" accept={accept} onChange={onFile} className="peer sr-only" />
      {filePreview?.isImage || (url && !url.endsWith(".pdf")) ? (
        <div className="flex flex-col gap-4 rounded-[14px] border border-line bg-white p-3 sm:flex-row sm:items-center sm:p-4">
          <div className="flex h-32 w-full flex-none items-center justify-center overflow-hidden rounded-[10px] bg-frost p-3 sm:h-28 sm:w-36">
            <img src={filePreview?.isImage ? filePreview.url : url} alt="Aperçu de l'image sélectionnée" className="h-full w-full object-contain" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col items-start gap-3">
            <div>
              <p className="m-0 text-[14px] font-bold text-ink">{filePreview ? "Aperçu de la photo sélectionnée" : "Photo enregistrée"}</p>
              <p className="mb-0 mt-1 text-[12px] text-ink-2">{state || "L’image sera affichée sur la vitrine après publication."}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <label htmlFor={inputId} className="inline-flex h-10 cursor-pointer items-center rounded-full bg-ink px-4 text-[13px] font-bold text-white transition-colors hover:bg-red peer-focus-visible:ring-2 peer-focus-visible:ring-red-50">
                Remplacer la photo
              </label>
              <button type="button" onClick={() => { setUrl(""); setFilePreview(null); setState(""); if (input.current) input.current.value = ""; }} className="inline-flex h-10 items-center rounded-full border border-solid border-field bg-white px-4 text-[13px] font-bold text-ink-2 transition-colors hover:border-red hover:text-red">
                Supprimer
              </button>
            </div>
          </div>
        </div>
      ) : (
        <label htmlFor={inputId} className="group flex min-h-40 w-full cursor-pointer flex-col items-center justify-center rounded-[14px] border-2 border-dashed border-field bg-white px-5 py-6 text-center transition-colors duration-200 hover:border-red hover:bg-red-50/40 peer-focus-visible:ring-2 peer-focus-visible:ring-red-50 sm:min-h-44">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red transition-transform duration-200 group-hover:-translate-y-0.5">
            {isImageUpload ? (
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14.5v4A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                <rect x="3.5" y="4.5" width="17" height="15" rx="2" stroke="currentColor" strokeWidth="1.7" />
                <circle cx="9" cy="10" r="1.5" stroke="currentColor" strokeWidth="1.5" />
                <path d="m5 17 4.5-4 3 2 3.5-4 3 3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </span>
          <span className="text-[14px] font-bold text-ink transition-colors group-hover:text-red">{isImageUpload ? "Cliquez pour ajouter une photo" : "Cliquez pour ajouter un fichier"}</span>
          <span className="mt-1.5 text-[12px] text-ink-2">{acceptedFormats.join(", ")}</span>
          {state && <span role="status" className="mt-2 text-[12px] font-bold text-ink">{state}</span>}
        </label>
      )}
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
      <label className={`${lab} sm:col-span-2`}>Mot de passe actuel<PasswordInput className={inp} name="current" autoComplete="current-password" /></label>
      <label className={lab}>Nouveau mot de passe (12 caractères min.)<PasswordInput className={inp} name="next" minLength={12} autoComplete="new-password" /></label>
      <label className={lab}>Confirmer le nouveau mot de passe<PasswordInput className={inp} name="confirm" minLength={12} autoComplete="new-password" /></label>
      {state?.error && <p className="m-0 rounded-[10px] bg-red-50 px-4 py-3 text-[14px] font-bold text-red sm:col-span-2" role="alert">{state.error}</p>}
      {state?.ok && <p className="m-0 rounded-[10px] bg-success-bg px-4 py-3 text-[14px] font-bold text-success sm:col-span-2" role="status">Identifiants modifiés. Les autres appareils connectés ont été déconnectés.</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="inline-flex h-10 items-center rounded-[10px] border-0 bg-red px-4 text-[14px] font-bold text-white disabled:opacity-50">{pending ? "…" : "Modifier mes identifiants"}</button>
      </div>
    </form>
  );
}

/**
 * Champ mot de passe avec bouton œil (afficher / masquer).
 * Le texte redevient masqué automatiquement au bout de 10 secondes et à l'envoi du formulaire.
 */
export function PasswordInput({ name, className = "", autoComplete, minLength, id }: { name: string; className?: string; autoComplete: string; minLength?: number; id?: string }) {
  const [visible, setVisible] = useState(false);
  const autoId = useId();
  const inputId = id ?? autoId;
  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => setVisible(false), 10_000);
    return () => clearTimeout(t);
  }, [visible]);
  return (
    <span className="relative block">
      <input
        id={inputId}
        className={`${className} pr-12`}
        name={name}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        minLength={minLength}
        required
        onBlur={(e) => { if (!e.relatedTarget || (e.relatedTarget as HTMLElement).dataset.pwdToggle !== inputId) setVisible(false); }}
      />
      <button
        type="button"
        data-pwd-toggle={inputId}
        aria-controls={inputId}
        aria-pressed={visible}
        aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        title={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        onClick={() => setVisible((v) => !v)}
        className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-[8px] border-0 bg-transparent text-ink-2 hover:bg-[#F7F3EF] hover:text-ink"
      >
        {visible ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 4.2A10.4 10.4 0 0 1 12 4c6.5 0 10 8 10 8a17.6 17.6 0 0 1-3.2 4.3" /><path d="M6.6 6.6C3.7 8.5 2 12 2 12s3.5 8 10 8a9.7 9.7 0 0 0 5.4-1.6" />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M2 12s3.5-8 10-8 10 8 10 8-3.5 8-10 8S2 12 2 12z" /><circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </span>
  );
}
