import { redirect } from "next/navigation";

// Les infos pratiques sont désormais sur l'accueil.
export default function InfosPage() {
  redirect("/#venir");
}
