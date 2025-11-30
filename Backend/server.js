import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";

const app = express();
app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "money_tracker",
  waitForConnections: true,
  connectionLimit: 10,
});

app.get("/api/transactions", async (req, res) => {
  const [rows] = await pool.query("SELECT *, tipe AS type, DATE_FORMAT(created_at, '%d/%m/%Y') AS date FROM transactions ORDER BY id DESC");
  res.json(rows);
});

app.post("/api/transactions", async (req, res) => {
  const { description, amount, type, category } = req.body;
  const [result] = await pool.query("INSERT INTO transactions (description, amount, tipe, category) VALUES (?, ?, ?, ?)", [description, amount, type, category]);
  const [newRow] = await pool.query("SELECT *, tipe AS type, DATE_FORMAT(created_at, '%d/%m/%Y') AS date FROM transactions WHERE id = ?", [result.insertId]);
  res.json(newRow[0]);
});

app.delete("/api/transactions/:id", async (req, res) => {
  await pool.query("DELETE FROM transactions WHERE id = ?", [req.params.id]);
  res.json({ ok: true });
});

app.get("/api/balance", async (req, res) => {
  const [rows] = await pool.query("SELECT SUM(CASE WHEN tipe='income' THEN amount ELSE -amount END) AS total FROM transactions");
  res.json({ total: rows[0].total || 0 });
});

app.listen(5000, () => console.log("BACKEND JALAN DI PORT 5000"));