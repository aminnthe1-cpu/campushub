const express = require("express");
const mysql = require("mysql2/promise");

const app = express();
const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  charset: "utf8mb4",
});

for (const table of ["annonces", "evenements"]) {
  app.get(`/api/${table}`, async (req, res) => {
    try {
      const [lignes] = await db.query(`SELECT titre, description FROM ${table} ORDER BY id`);
      res.json(lignes);
    } catch (erreur) {
      console.error(erreur.message);
      res.status(500).json({ erreur: "Base de données indisponible" });
    }
  });
}

app.listen(3000, () => console.log("API sur le port 3000"));
