import { desc } from "drizzle-orm";
import { Card, Empty, Head, dateFr, inp, lab } from "@/components/admin/bits";
import { CredentialsForm, Submit, Switch } from "@/components/admin/ui";
import { getAdminCredentials } from "@/lib/admin-auth";
import { getDb, schema } from "@/db";
import { getSettings } from "@/lib/data";
import { changeCredentials, saveSettings, toggleSetting } from "../../actions";

/** Libellés lisibles du journal (les identifiants techniques ne sont pas affichés). */
const ACTIONS: Record<string, string> = {
  login: "Connexion",
  "login-failed": "Tentative de connexion refusée",
  "credentials-changed": "Identifiants modifiés",
  "credentials-refused": "Changement d'identifiants refusé",
  create: "Ajout",
  update: "Modification",
  delete: "Suppression",
  publish: "Publication",
  unpublish: "Masquage",
  toggle: "Interrupteur",
  save: "Enregistrement",
};
const ENTITIES: Record<string, string> = {
  admin: "compte admin",
  stand: "stand",
  program_item: "programme",
  sponsor: "sponsor",
  event_poster: "affiche",
  faq_item: "FAQ",
  content_blocks: "textes du site",
  settings: "réglages",
};

export default async function AdminSettings() {
  const db = await getDb();
  const [s, logs, creds] = await Promise.all([
    getSettings(),
    db.select().from(schema.auditLogs).orderBy(desc(schema.auditLogs.createdAt)).limit(20),
    getAdminCredentials(),
  ]);
  return (
    <>
      <Head title="Paramètres" />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card title="Événement, contacts et tarifs" sub="Les contacts et les tarifs sont affichés sur le site à titre d’information (aucun paiement en ligne).">
          <form action={saveSettings} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className={`${lab} sm:col-span-2`}>Ouverture du marché (compte à rebours)<input className={inp} name="eventStart" defaultValue={s.eventStart} placeholder="2026-12-16T00:00:00+01:00" /></label>
            <label className={`${lab} sm:col-span-2`}>Contacts affichés sur le site (un numéro par ligne, dans l’ordre)<textarea className={`${inp} h-24 py-2`} name="contacts" defaultValue={s.contacts.join("\n")} /></label>
            <label className={lab}>Stand interne (FCFA)<input className={inp} name="standInternal" inputMode="numeric" defaultValue={s.prices.standInternal} /></label>
            <label className={lab}>Stand externe (FCFA)<input className={inp} name="standExternal" inputMode="numeric" defaultValue={s.prices.standExternal} /></label>
            <label className={`${lab} sm:col-span-2`}>Ticket Christmas Chill (FCFA)<input className={inp} name="chillTicket" inputMode="numeric" defaultValue={s.prices.chillTicket} /></label>
            {["facebook", "instagram", "tiktok", "whatsapp"].map((k) => (
              <label key={k} className={lab}><span className="capitalize">{k}</span><input className={inp} name={k} type="url" defaultValue={s.socials?.[k] ?? ""} placeholder="https://" /></label>
            ))}
            <div className="sm:col-span-2"><Submit>Enregistrer</Submit></div>
          </form>
        </Card>

        <Card title="Interrupteurs" sub="Chaque interrupteur s'applique au site immédiatement.">
          <Switch name="sponsorsVisible" on={s.sponsorsVisible} action={toggleSetting} label="Afficher la section Sponsors sur le site (si au moins un sponsor est publié)" />
          <Switch name="posterDownload" on={s.posterDownload} action={toggleSetting} label="Téléchargement de l’affiche" />
          <Switch name="posterShare" on={s.posterShare} action={toggleSetting} label="Partage de l’affiche" />
        </Card>

        <Card title="Identifiants de connexion" sub={creds.passwordChanged ? "Vous seul connaissez ce mot de passe : il est enregistré sous forme chiffrée (hash), personne ne peut le relire." : "Vous utilisez encore le mot de passe initial. Changez-le pour être le seul à pouvoir vous connecter."} className="xl:col-span-2">
          <CredentialsForm email={creds.email ?? ""} action={changeCredentials} />
        </Card>

        <Card title="Journal des actions" sub="Les 20 dernières actions sur le dashboard. Aucune adresse IP n'est conservée." className="xl:col-span-2">
          {logs.length === 0 ? <Empty>Aucune action enregistrée.</Empty> : (
            <ul className="m-0 list-none p-0">
              {logs.map((l) => (
                <li key={l.id} className={`flex flex-wrap gap-x-4 border-t border-[#F1E9E4] py-2 text-[13px] ${l.action === "login-failed" || l.action === "credentials-refused" ? "text-red" : ""}`}>
                  <span className="w-[110px] text-ink-2">{dateFr(l.createdAt)}</span>
                  <strong>{ACTIONS[l.action] ?? l.action}</strong>
                  <span className="text-ink-2">{ENTITIES[l.entity] ?? l.entity}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
