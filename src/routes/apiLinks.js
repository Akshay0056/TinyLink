import express from "express";
import { query } from "../db.js";
import { generateRandomCode, isValidUrl, CODE_REGEX } from "../utils.js";

const router = express.Router();

// List all links
router.get("/", async (_req, res) => {
  const result = await query("SELECT * FROM links ORDER BY created_at DESC");
  res.json(result.rows);
});

// Create link
router.post("/", express.json(), async (req, res) => {
  const { url, code } = req.body;

  if (!isValidUrl(url)) {
    return res.status(400).json({ error: "Invalid URL" });
  }

  const short = code || generateRandomCode();

  const exists = await query("SELECT code FROM links WHERE code=$1", [short]);
  if (exists.rowCount > 0) {
    return res.status(409).json({ error: "Code already exists" });
  }

  await query("INSERT INTO links (code, url) VALUES ($1, $2)", [short, url]);
  res.status(201).json({ code: short, url });
});

// Single link stats
router.get("/:code", async (req, res) => {
  const { code } = req.params;

  const result = await query("SELECT * FROM links WHERE code=$1", [code]);
  if (result.rowCount === 0) {
    return res.status(404).json({ error: "Not found" });
  }

  res.json(result.rows[0]);
});

// Delete link
router.delete("/:code", async (req, res) => {
  const { code } = req.params;

  const deleted = await query(
    "DELETE FROM links WHERE code=$1 RETURNING code",
    [code]
  );
  if (deleted.rowCount === 0) {
    return res.status(404).json({ error: "Not found" });
  }

  res.json({ ok: true });
});

export default router;
