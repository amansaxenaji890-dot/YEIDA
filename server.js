const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// =============================
// DATA
// =============================

const dataDir = path.join(__dirname, "data");
const leadsFile = path.join(dataDir, "leads.json");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

if (!fs.existsSync(leadsFile)) {
  fs.writeFileSync(leadsFile, "[]", "utf8");
}

// =============================
// MIDDLEWARE
// =============================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =============================
// SERVE WEBSITE
// =============================

app.use(express.static(__dirname));

// =============================
// HEALTH CHECK
// =============================

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    service: "NexaLand Realty API"
  });
});

// =============================
// LEADS
// =============================

app.post("/api/leads", (req, res) => {
  try {
    const { name, phone, market, budget } = req.body || {};

    if (!name || !phone) {
      return res.status(400).json({
        ok: false,
        message: "Name and mobile number are required."
      });
    }

    const leads = JSON.parse(
      fs.readFileSync(leadsFile, "utf8")
    );

    leads.push({
      id: Date.now(),
      name: String(name).trim(),
      phone: String(phone).trim(),
      market: market || "Both",
      budget: budget || "",
      createdAt: new Date().toISOString()
    });

    fs.writeFileSync(
      leadsFile,
      JSON.stringify(leads, null, 2),
      "utf8"
    );

    res.json({
      ok: true,
      message:
        "Thanks — your requirement has been received. Our team will contact you shortly."
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      ok: false,
      message: "Unable to save enquiry."
    });
  }
});

// =============================
// PROPERTIES
// =============================

app.get("/api/properties", (req, res) => {
  res.json([
    {
      id: 1,
      market: "YEIDA",
      title: "300 MT Premium Plot",
      sector: "Sector 20",
      size: "300 MT",
      facing: "North",
      feature: "Green Belt Facing",
      price: "₹4.00 Cr"
    },
    {
      id: 2,
      market: "YEIDA",
      title: "200 MT Corner Plot",
      sector: "Sector 18",
      size: "200 MT",
      facing: "South-East",
      feature: "Corner",
      price: "₹3.10 Cr"
    },
    {
      id: 3,
      market: "YEIDA",
      title: "120 MT Residential Plot",
      sector: "Sector 22D",
      size: "120 MT",
      facing: "East",
      feature: "Prime Location",
      price: "₹1.90 Cr"
    },
    {
      id: 4,
      market: "Greater Noida",
      title: "Premium Residential Plot",
      sector: "Alpha / Beta Area",
      size: "200 MT",
      facing: "North",
      feature: "Wide Road",
      price: "On Request"
    }
  ]);
});

// =============================
// FRONTEND FALLBACK
// =============================

app.use((req, res) => {

  if (req.path.startsWith("/api/")) {
    return res.status(404).json({
      ok: false,
      message: "API route not found"
    });
  }

  res.sendFile(
    path.join(__dirname, "index.html")
  );
});

// =============================
// START
// =============================

app.listen(PORT, "0.0.0.0", () => {
  console.log(`NexaLand Realty running on port ${PORT}`);
});
