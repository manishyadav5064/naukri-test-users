// server.js
import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

/* ------------------------------
   STEP 1 — Create Account
------------------------------ */
app.post("/api/account", async (req, res) => {
  console.log("✅ /api/account hit");

  try {
    const response = await fetch(
      "https://www.naukri.com/cloudgateway-mynaukri/resman-aggregator-services/v0/account",
      {
        method: "POST",
        headers: {
          accept: "application/json",
          appid: "104",
          clientid: "d3skt0p",
          systemid: "WEB",
          "content-type": "application/json",
        },
        body: JSON.stringify(req.body),
      }
    );

    const cookies = response.headers.get("set-cookie");
    const text = await response.text();

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      console.error("⚠️ Invalid JSON from /account:", text);
      return res.status(500).json({ error: "Invalid JSON from account API" });
    }

    res.json({ data, cookies });
  } catch (err) {
    console.error("❌ Account API error:", err);
    res.status(500).json({ error: err.message });
  }
});

/* ------------------------------
   STEP 2 — Update Profile
------------------------------ */
app.post("/api/profile", async (req, res) => {
  console.log("✅ /api/profile hit");

  try {
    const { payload, token } = req.body;
    if (!token) return res.status(400).json({ error: "Missing Bearer token" });

    const response = await fetch(
      "https://www.naukri.com/cloudgateway-mynaukri/resman-aggregator-services/v1/users/self/fullprofiles",
      {
        method: "POST",
        headers: {
          accept: "application/json",
          "accept-language": "en-US,en;q=0.9",
          appid: "105",
          authorization: `Bearer ${token}`,
          clientid: "d3skt0p",
          "content-type": "application/json",
          origin: "https://www.naukri.com",
          referer:
            "https://www.naukri.com/mnjuser/profile?id=&altresid&action=modalOpen",
          systemid: "Naukri",
          "x-http-method-override": "PUT",
        },
        body: JSON.stringify(payload),
      }
    );

    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      console.error("⚠️ Invalid JSON from /profile:", text);
      return res.status(500).json({ error: "Invalid JSON from profile API" });
    }

    res.json(data);
  } catch (err) {
    console.error("❌ Profile API error:", err);
    res.status(500).json({ error: err.message });
  }
});

/* ------------------------------
   STEP 3 — Serve Frontend
------------------------------ */
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

/* ------------------------------
   Local Development Mode
------------------------------ */
if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () =>
    console.log(`🚀 Running locally: http://localhost:${PORT}`)
  );
}

export default app;
