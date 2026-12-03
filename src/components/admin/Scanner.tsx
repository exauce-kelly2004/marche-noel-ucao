"use client";

import { Scanner as QrScanner } from "@yudiel/react-qr-scanner";
import { useRef, useState } from "react";
import { checkInScannedTicket } from "@/app/admin/actions";
import { hhmm } from "@/components/ui";

type ScanResult = Awaited<ReturnType<typeof checkInScannedTicket>>;

/** Extrait le code d'un lien `https://<site>/t/<code>` (ou accepte le code seul). */
function extractCode(raw: string): string | null {
  const m = raw.trim().match(/(?:\/t\/)?([A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{8,})\/?$/);
  return m ? m[1] : null;
}

export default function Scanner() {
  const [error, setError] = useState("");
  const [manual, setManual] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [checking, setChecking] = useState(false);
  const done = useRef(false);

  const open = async (raw: string) => {
    const code = extractCode(raw);
    if (!code) return setError("Ce QR code n'est pas un ticket du Marché de Noël.");
    if (done.current) return;
    done.current = true;
    setError("");
    setChecking(true);
    try {
      setResult(await checkInScannedTicket(code));
      setManual("");
    } catch {
      done.current = false;
      setError("Impossible de vérifier ce ticket. Vérifiez la connexion puis réessayez.");
    } finally {
      setChecking(false);
    }
  };

  const resultLabels: Record<NonNullable<ScanResult>["status"], string> = {
    "checked-in": `Entrée validée${result?.checkedInAt ? ` à ${hhmm(new Date(result.checkedInAt))}` : ""}`,
    "already-used": `Déjà utilisé${result?.checkedInAt ? ` à ${hhmm(new Date(result.checkedInAt))}` : ""} — entrée refusée`,
    cancelled: "Ticket annulé — entrée refusée",
    invalid: "Ticket invalide — entrée refusée",
  };
  const resultTone = result?.status === "checked-in"
    ? "bg-success-bg text-success"
    : result?.status === "already-used"
      ? "bg-pending-bg text-pending"
      : "bg-red-50 text-red";

  return (
    <div>
      <div className="mx-auto aspect-square w-full max-w-[460px] overflow-hidden rounded-[16px] bg-ink">
        <QrScanner
          onScan={(codes) => codes[0]?.rawValue && open(codes[0].rawValue)}
          onError={() => setError("Caméra indisponible : autorisez l'accès à la caméra ou saisissez le code ci-dessous.")}
          constraints={{ facingMode: "environment" }}
          formats={["qr_code"]}
          scanDelay={400}
        />
      </div>
      {error && <p className="mb-0 mt-4 rounded-[10px] bg-red-50 px-4 py-3 text-[14px] font-bold text-red" role="alert">{error}</p>}
      {result && (
        <div className={`mt-4 rounded-[12px] px-4 py-4 ${resultTone}`} role="status" aria-live="polite">
          <p className="m-0 text-[18px] font-extrabold">{resultLabels[result.status]}</p>
          {result.holderName && <p className="mb-0 mt-1 text-[14px] font-bold">{result.holderName}{result.number ? ` · ${result.number}` : ""}</p>}
        </div>
      )}
      {result ? (
        <button type="button" onClick={() => { done.current = false; setResult(null); setError(""); }} className="mt-5 h-11 rounded-[10px] border-0 bg-ink px-4 text-[14px] font-bold text-white">Scanner le ticket suivant</button>
      ) : (
        <form className="mt-5 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); void open(manual); }}>
          <label className="sr-only" htmlFor="code-manuel">Lien ou code du ticket</label>
          <input id="code-manuel" value={manual} onChange={(e) => setManual(e.target.value)} placeholder="Ou collez le lien / code du ticket" className="h-11 min-w-0 flex-1 rounded-[10px] border border-field px-3 text-[14px] focus:border-red focus:outline-none" />
          <button type="submit" disabled={checking} className="h-11 rounded-[10px] border-0 bg-ink px-4 text-[14px] font-bold text-white disabled:opacity-50">{checking ? "Vérification…" : "Vérifier"}</button>
        </form>
      )}
    </div>
  );
}
