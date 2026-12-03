import { z } from "zod";

const name = (label: string, max = 60) =>
  z.string().trim().min(2, `${label} : 2 caractères minimum.`).max(max, `${label} : ${max} caractères maximum.`);

const phone = z
  .string()
  .trim()
  .regex(/^\+?[\d\s.-]{8,20}$/, "Numéro de téléphone invalide.");
const email = z.string().trim().toLowerCase().email("Adresse e-mail invalide.").max(120);

export const ticketOrderSchema = z.object({
  buyerName: name("Nom et prénom", 80),
  phone,
  email,
  quantity: z.number().int().min(1).max(50),
  holderNames: z.array(z.string().trim().max(80)).max(50),
});
export type TicketOrderInput = z.infer<typeof ticketOrderSchema>;

/** Première erreur par champ, pour l'affichage sous les champs. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const k = String(issue.path[0] ?? "_");
    if (!out[k]) out[k] = issue.message;
  }
  return out;
}
