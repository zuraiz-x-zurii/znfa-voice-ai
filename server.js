require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.ELEVENLABS_API_KEY;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/status", (_req, res) => {
  res.json({ configured: Boolean(API_KEY) });
});

app.get("/api/voices", async (_req, res) => {
  if (!API_KEY) return res.status(503).json({ error: "Add ELEVENLABS_API_KEY to your .env file first." });
  try {
    const response = await fetch("https://api.elevenlabs.io/v1/voices", {
      headers: { "xi-api-key": API_KEY }
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.detail?.message || data.detail || "Could not load voices." });
    res.json({ voices: (data.voices || []).map(v => ({ voice_id: v.voice_id, name: v.name, category: v.category })) });
  } catch {
    res.status(502).json({ error: "Could not connect to the voice provider." });
  }
});

app.post("/api/speech", async (req, res) => {
  if (!API_KEY) return res.status(503).json({ error: "Add ELEVENLABS_API_KEY to your .env file first." });
  const { text, voiceId, modelId } = req.body || {};
  if (typeof text !== "string" || !text.trim()) return res.status(400).json({ error: "Please enter text to convert." });
  if (text.length > 5000) return res.status(400).json({ error: "Please keep text under 5,000 characters." });
  if (typeof voiceId !== "string" || !/^[A-Za-z0-9_-]{5,80}$/.test(voiceId)) return res.status(400).json({ error: "Choose a valid voice." });

  try {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`, {
      method: "POST",
      headers: { "xi-api-key": API_KEY, "Content-Type": "application/json", "Accept": "audio/mpeg" },
      body: JSON.stringify({
        text: text.trim(),
        model_id: modelId === "eleven_v3" ? "eleven_v3" : "eleven_multilingual_v2"
      })
    });
    if (!response.ok) {
      let message = "Speech generation failed.";
      try { const err = await response.json(); message = err.detail?.message || err.detail || message; } catch {}
      return res.status(response.status).json({ error: typeof message === "string" ? message : "Speech generation failed." });
    }
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Disposition", 'attachment; filename="znfa-voice.mp3"');
    const audio = Buffer.from(await response.arrayBuffer());
    res.send(audio);
  } catch {
    res.status(502).json({ error: "Voice service is temporarily unavailable. Please try again." });
  }
});

app.listen(PORT, () => console.log(`ZNFA Voice AI running at http://localhost:${PORT}`));