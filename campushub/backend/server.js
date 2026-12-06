const express = require("express");
const mysql = require("mysql2/promise");
const crypto = require("crypto");

const app = express();
app.use(express.json({ limit: "10kb" }));

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  charset: "utf8mb4",
});

const STATUTS = ["En attente", "Acceptée", "Refusée"];

// Les routes d'administration exigent le mot de passe ADMIN_PASSWORD
function admin(req, res, next) {
  const hash = (v) => crypto.createHash("sha256").update(v).digest();
  const attendu = process.env.ADMIN_PASSWORD;
  let recu = "";
  try { recu = decodeURIComponent(req.get("x-admin-password") || ""); } catch {}
  if (attendu && crypto.timingSafeEqual(hash(recu), hash(attendu))) return next();
  res.status(401).json({ erreur: "Mot de passe administrateur incorrect" });
}

// Renvoie le texte nettoyé, ou null s'il est vide ou trop long
function texte(valeur, max) {
  if (typeof valeur !== "string") return null;
  const propre = valeur.trim();
  return propre && propre.length <= max ? propre : null;
}

const route = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (erreur) {
    console.error(erreur.message);
    res.status(500).json({ erreur: "Base de données indisponible" });
  }
};
const invalide = (res) => res.status(400).json({ erreur: "Champs vides ou trop longs" });
const introuvable = (res) => res.status(404).json({ erreur: "Élément introuvable" });

app.post("/api/connexion", admin, (req, res) => res.json({ ok: true }));

for (const table of ["annonces", "evenements"]) {
  app.get(`/api/${table}`, route(async (req, res) => {
    const [lignes] = await db.query(`SELECT id, titre, description FROM ${table} ORDER BY id DESC`);
    res.json(lignes);
  }));
  app.post(`/api/${table}`, admin, route(async (req, res) => {
    const titre = texte(req.body?.titre, 100);
    const description = texte(req.body?.description, 255);
    if (!titre || !description) return invalide(res);
    const [r] = await db.execute(`INSERT INTO ${table} (titre, description) VALUES (?, ?)`, [titre, description]);
    res.status(201).json({ id: r.insertId });
  }));
  app.put(`/api/${table}/:id`, admin, route(async (req, res) => {
    const titre = texte(req.body?.titre, 100);
    const description = texte(req.body?.description, 255);
    if (!titre || !description) return invalide(res);
    const [r] = await db.execute(`UPDATE ${table} SET titre = ?, description = ? WHERE id = ?`, [titre, description, req.params.id]);
    r.affectedRows ? res.json({ ok: true }) : introuvable(res);
  }));
  app.delete(`/api/${table}/:id`, admin, route(async (req, res) => {
    const [r] = await db.execute(`DELETE FROM ${table} WHERE id = ?`, [req.params.id]);
    r.affectedRows ? res.json({ ok: true }) : introuvable(res);
  }));
}

// Un étudiant envoie une demande et reçoit un code de suivi
app.post("/api/demandes", route(async (req, res) => {
  const nom = texte(req.body?.nom, 80);
  const type = texte(req.body?.type, 60);
  const message = texte(req.body?.message, 255);
  if (!nom || !type || !message) return invalide(res);
  const code = crypto.randomBytes(5).toString("hex").toUpperCase();
  await db.execute("INSERT INTO demandes (code, nom, type, message) VALUES (?, ?, ?, ?)", [code, nom, type, message]);
  res.status(201).json({ code });
}));
app.get("/api/suivi/:code", route(async (req, res) => {
  const [lignes] = await db.execute("SELECT type, statut FROM demandes WHERE code = ?", [req.params.code]);
  lignes.length ? res.json(lignes[0]) : introuvable(res);
}));
app.get("/api/demandes", admin, route(async (req, res) => {
  const [lignes] = await db.query("SELECT id, nom, type, message, statut FROM demandes ORDER BY id DESC");
  res.json(lignes);
}));
app.put("/api/demandes/:id", admin, route(async (req, res) => {
  const statut = req.body?.statut;
  if (!STATUTS.includes(statut)) return invalide(res);
  const [r] = await db.execute("UPDATE demandes SET statut = ? WHERE id = ?", [statut, req.params.id]);
  r.affectedRows ? res.json({ ok: true }) : introuvable(res);
}));

// La table des demandes est créée au démarrage, même si la base existe déjà
async function demarrer() {
  try {
    await db.query(`CREATE TABLE IF NOT EXISTS demandes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      code CHAR(10) NOT NULL UNIQUE,
      nom VARCHAR(80) NOT NULL,
      type VARCHAR(60) NOT NULL,
      message VARCHAR(255) NOT NULL,
      statut VARCHAR(20) NOT NULL DEFAULT 'En attente'
    ) CHARACTER SET utf8mb4`);
    app.listen(3000, () => console.log("API sur le port 3000"));
  } catch (erreur) {
    console.error("Base pas encore prête :", erreur.message);
    setTimeout(demarrer, 3000);
  }
}
demarrer();
