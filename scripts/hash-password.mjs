// Génère la valeur de ADMIN_PASSWORD_HASH : npm run admin:hash -- "mot-de-passe"
// Le hash bcrypt est encodé en base64 pour éviter que les « $ » soient interprétés dans les fichiers .env.
import bcrypt from "bcryptjs";

const pwd = process.argv[2];
if (!pwd) {
  console.error('Usage : npm run admin:hash -- "mot-de-passe"');
  process.exit(1);
}
const hash = bcrypt.hashSync(pwd, 12);
console.log("ADMIN_PASSWORD_HASH=" + Buffer.from(hash).toString("base64"));
