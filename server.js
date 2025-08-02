require('dotenv').config();
const express = require('express');
const app = express();
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database('portfolio.db');
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

// Ensure schema
const schemaSql = `CREATE TABLE IF NOT EXISTS portfolio (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ticker TEXT NOT NULL UNIQUE,
  volume INTEGER NOT NULL CHECK (volume >= 0),
  price REAL DEFAULT 0
);`;
db.run(schemaSql);

// API routes
app.get('/api/portfolio', (req, res) => {
  db.all('SELECT *, volume * price AS value FROM portfolio', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/portfolio', (req, res) => {
  const { ticker, volume, price } = req.body;
  const sql = `INSERT OR REPLACE INTO portfolio (id, ticker, volume, price)
               VALUES ((SELECT id FROM portfolio WHERE ticker = ?), ?, ?, ?)`;
  db.run(sql, [ticker, ticker, volume, price], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
