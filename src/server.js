import express from "express";
import dotenv from "dotenv";
dotenv.config();

import apiLinks from "./routes/apiLinks.js";
import healthz from "./routes/healthz.js";
import { query } from "./db.js";
import { CODE_REGEX } from "./utils.js";

import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Serve frontend
app.use(express.static("public"));

// Stats page (must be before redirect)
app.get("/code/:code", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/code.html"));
});

// API
app.use("/api/links", apiLinks);
app.use("/healthz", healthz);

// Redirect route
app.get("/:code", async (req, res) => {
  const code = req.params.code;

  if (!CODE_REGEX.test(code)) return res.status(404).send("Not found");

  const result = await query("SELECT url FROM links WHERE code=$1", [code]);
  if (result.rowCount === 0) return res.status(404).send("Not found");

  const url = result.rows[0].url;

  await query(
    "UPDATE links SET clicks = clicks + 1, last_clicked = NOW() WHERE code=$1",
    [code]
  );

  return res.redirect(302, url);
});

app.listen(PORT, () => console.log("Server running on port", PORT));
