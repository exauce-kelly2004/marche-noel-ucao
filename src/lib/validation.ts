import { z } from "zod";
import { CATEGORIES } from "./constants";

const name = (label: string, max = 60) =>
  z.string().trim().min(2, `${label} : 2 caractères minimum.`).max(max, `${label} : ${max} caractères maximum.`);

const phone = z
  .string()
  .trim()
  .regex(/^\+?[\d\s.-]{8,20}$/, "Numéro de téléphone invalide.");
const email = z.string().trim().toLowerCase().email("Adresse e-mail invalide.").max(120);

export const standStep1Schema = z.object({
  exhibitorType: z.enum(["internal", "external"]),
  firstName: name("Prénom"),
  lastName: name("Nom"),
  phone,
  email,
});

export const standStep2Schema = z.object({
  standName: z.string().trim().min(2, "Nom du stand : 2 caractères minimum.").max(22, "22 caractères maximum."),
  productName: z.string().trim().min(2, "Nom du produit : 2 caractères minimum.").max(30, "30 caractères maximum."),
  category: z.enum(CATEGORIES),
  shortDescription: z.string().trim().max(160, "160 caractères maximum."),
  photoOriginalUrl: z.string().min(1, "La photo du produit est obligatoire."),
  photoCutoutUrl: z.string().nullable(),
});

export const standBookingSchema = standStep1Schema.extend(standStep2Schema.shape).extend({
  acceptRules: z.literal(true, "Vous devez accepter le règlement des exposants."),
});
export type StandBookingInput = z.infer<typeof standBookingSchema>;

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
