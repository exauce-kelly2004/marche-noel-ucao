import { desc } from "drizzle-orm";
import { Card, Empty, Head, dateFr, inp, lab } from "@/components/admin/bits";
import { CredentialsForm, Submit, Switch } from "@/components/admin/ui";
import { getAdminCredentials } from "@/lib/admin-auth";
import { getDb, schema } from "@/db";
import { fcfa } from "@/lib/constants";
import { getSettings } from "@/lib/data";
import { changeCredentials, savePrices, saveSettings, toggleSetting } from "../../actions";

export default async function AdminSettings() {
  const db = await getDb();
  const [s, logs] = await Promise.all([getSettings(), db.select().from(schema.auditLogs).orderBy(desc(schema.auditLogs.createdAt)).limit(15)]);
  const configuredProvider = process.env.PAYMENT_PROVIDER;
  const isProductionDeployment = process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
  const isLiveDeployment = process.env.VERCEL_ENV === "production" || (process.env.NODE_ENV === "production" && process.env.VERCEL !== "1");
  const selectedProvider = configuredProvider ?? (isProductionDeployment ? "" : "mock");
  const knownProvider = ["mock", "fedapay", "kkiapay"].includes(selectedProvider);
  const provider = configuredProvider ?? (isProductionDeployment ? "non configuré" : "mock (local par défaut)");
  const paymentConfigurationWarning =
    (!configuredProvider && isProductionDeployment) ||
    !knownProvider ||
    (configuredProvider === "mock" && isProductionDeployment) ||
    (isLiveDeployment && process.env.PAYMENT_ENV !== "live");
  const creds = await getAdminCredentials();
  return (
    <>
      <Head title="Paramètres" />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card title="Prix" sub="Les montants sont toujours calculés côté serveur à partir de ces valeurs.">
          <form action={savePrices} className="grid grid-cols-3 gap-[10px]">
            <label className={lab}>Stand interne<input className={`${inp} font-bold`} name="standInternal" inputMode="numeric" defaultValue={fcfa(s.prices.standInternal)} /></label>
            <label className={lab}>Stand externe<input className={`${inp} font-bold`} name="standExternal" inputMode="numeric" defaultValue={fcfa(s.prices.standExternal)} /></label>
            <label className={lab}>Ticket soirée<input className={`${inp} font-bold`} name="ticket" inputMode="numeric" defaultValue={fcfa(s.prices.ticket)} /></label>
            <div className="col-span-3"><Submit>Enregistrer les prix</Submit></div>
          </form>
        </Card>

        <Card title="Interrupteurs">
          <Switch name="ticketsOpen" on={s.ticketsOpen} action={toggleSetting} label="Billetterie de la soirée ouverte" />
          <Switch name="programVisible" on={s.programVisible} action={toggleSetting} label="Programme visible sur le site" />
          <Switch name="posterDownload" on={s.posterDownload} action={toggleSetting} label="Téléchargement de l’affiche" />
          <Switch name="posterShare" on={s.posterShare} action={toggleSetting} label="Partage de l’affiche" />
        </Card>

        <Card title="Événement, infoline et réseaux sociaux">
          <form action={saveSettings} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className={lab}>Ouverture (compte à rebours)<input className={inp} name="eventStart" defaultValue={s.eventStart} placeholder="2026-12-16T00:00:00+01:00" /></label>
            <label className={lab}>Tickets max. par commande<input className={inp} name="ticketMaxPerOrder" type="number" min={1} max={50} defaultValue={s.ticketMaxPerOrder} /></label>
            <label className={`${lab} sm:col-span-2`}>Infoline (un numéro par ligne)<textarea className={`${inp} h-20 py-2`} name="infoline" defaultValue={s.infoline.join("\n")} /></label>
            {["facebook", "instagram", "tiktok", "whatsapp"].map((k) => (
              <label key={k} className={lab}><span className="capitalize">{k}</span><input className={inp} name={k} type="url" defaultValue={s.socials?.[k] ?? ""} placeholder="https://" /></label>
            ))}
            <div className="sm:col-span-2"><Submit>Enregistrer</Submit></div>
          </form>
        </Card>

        <Card title="Paiement" sub="Le mode mock est réservé au développement local ; la production exige un prestataire réel et PAYMENT_ENV=live.">
          {paymentConfigurationWarning && <p role="alert" className="mb-4 mt-0 rounded-[10px] bg-red-50 px-4 py-3 text-[14px] font-bold text-red">Configuration de paiement à corriger avant tout encaissement.</p>}
          <dl className="m-0 grid grid-cols-[160px_1fr] gap-y-2 text-[14px]">
            <dt className="text-ink-2">Prestataire</dt><dd className="m-0 font-bold">{knownProvider ? provider : `${provider} (inconnu)`}{configuredProvider === "mock" ? " (démonstration)" : ""}</dd>
            <dt className="text-ink-2">Environnement</dt><dd className="m-0 font-bold">{process.env.PAYMENT_ENV ?? (isLiveDeployment ? "non configuré" : "sandbox")}</dd>
            <dt className="text-ink-2">Clé API</dt><dd className="m-0">{process.env.PAYMENT_API_KEY ? "définie" : "non définie"}</dd>
            <dt className="text-ink-2">E-mails (Resend)</dt><dd className="m-0">{process.env.RESEND_API_KEY ? "actifs" : "non configurés (journalisés)"}</dd>
          </dl>
        </Card>

        <Card title="Identifiants de connexion" sub={creds.passwordChanged ? "Vous seul connaissez ce mot de passe : il est enregistré sous forme chiffrée (hash), personne ne peut le relire." : "Vous utilisez encore le mot de passe initial. Changez-le pour être le seul à pouvoir vous connecter."} className="xl:col-span-2">
          <CredentialsForm email={creds.email ?? ""} action={changeCredentials} />
        </Card>

        <Card title="Journal des actions" className="xl:col-span-2">
          {logs.length === 0 ? <Empty>Aucune action enregistrée.</Empty> : (
            <ul className="m-0 list-none p-0">
              {logs.map((l) => (
                <li key={l.id} className="flex flex-wrap gap-x-4 border-t border-[#F1E9E4] py-2 text-[13px]"><span className="w-[110px] text-ink-2">{dateFr(l.createdAt)}</span><strong>{l.action}</strong><span className="text-ink-2">{l.entity}{l.entityId ? ` · ${l.entityId}` : ""}</span></li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
