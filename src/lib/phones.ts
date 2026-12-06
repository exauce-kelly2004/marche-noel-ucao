/**
 * Numéros publics d'un exposant, stockés dans `stands.phones` :
 * « w:0128212160 / t:0197000000 » — w = WhatsApp, t = appel direct.
 * Un ancien numéro sans préfixe est traité comme un appel (on n'annonce jamais WhatsApp à tort).
 */
export type PhoneKind = "wa" | "tel";
export type Phone = { kind: PhoneKind; digits: string; label: string; intl: string };

export const MAX_PHONES = 3;

/** « 00229 01 28 21 21 60 » → « 0128212160 » (numéro béninois sans indicatif). */
export function cleanDigits(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00229")) d = d.slice(5);
  else if (d.startsWith("229") && d.length > 10) d = d.slice(3);
  return d.slice(0, 15);
}

export function toPhone(kind: PhoneKind, raw: string): Phone {
  const digits = cleanDigits(raw);
  const label = digits.length === 10 || digits.length === 8 ? digits.replace(/(\d{2})(?=\d)/g, "$1 ") : digits;
  return { kind, digits, label, intl: `229${digits}` };
}

export function parsePhones(stored: string): Phone[] {
  return stored
    .split(/[/,;]+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => toPhone(/^w:/i.test(t) ? "wa" : "tel", t.replace(/^[wt]:/i, "")))
    .filter((p) => p.digits.length >= 8)
    .slice(0, MAX_PHONES);
}

export function serializePhones(list: { kind: PhoneKind; digits: string }[]): string {
  return list
    .map((p) => ({ kind: p.kind, digits: cleanDigits(p.digits) }))
    .filter((p) => p.digits.length >= 8)
    .slice(0, MAX_PHONES)
    .map((p) => `${p.kind === "wa" ? "w" : "t"}:${p.digits}`)
    .join(" / ")
    .slice(0, 80);
}
