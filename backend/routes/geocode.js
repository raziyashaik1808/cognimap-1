// routes/geocode.js — Nominatim Place Search
const express = require("express");
const router = express.Router();
const axios = require("axios");
const NodeCache = require("node-cache");

const cache = new NodeCache({ stdTTL: 600 }); // 10 min cache

// GET /api/geocode?q=search+term
router.get("/", async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 2) {
      return res.status(400).json({ error: "Query too short" });
    }

    const cacheKey = `geo_${q.toLowerCase().trim()}`;
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    // Nominatim — free OSM geocoding
    const { data } = await axios.get("https://nominatim.openstreetmap.org/search", {
      params: {
        q: q.trim(),
        format: "json",
        limit: 5,
        addressdetails: 1,
      },
      headers: {
        "User-Agent": "Cognimap/1.0 (contact@cognimap.app)", // required by Nominatim ToS
        "Accept-Language": "en",
      },
      timeout: 8000,
    });

    const results = data.map((item) => ({
      placeId: item.place_id,
      displayName: item.display_name,
      shortName:
        item.address?.city ||
        item.address?.town ||
        item.address?.village ||
        item.address?.county ||
        item.display_name.split(",")[0],
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
      type: item.type,
      category: item.class,
    }));

    cache.set(cacheKey, results);
    return res.json(results);
  } catch (err) {
    console.error("Geocode error:", err.message);
    return res.status(500).json({ error: "Geocoding failed" });
  }
});

// GET /api/geocode/reverse?lat=&lng=
router.get("/reverse", async (req, res) => {
  try {
    const { lat, lng } = req.query;
    if (!lat || !lng) return res.status(400).json({ error: "Missing coordinates" });

    const { data } = await axios.get("https://nominatim.openstreetmap.org/reverse", {
      params: { lat, lon: lng, format: "json" },
      headers: { "User-Agent": "Cognimap/1.0" },
      timeout: 5000,
    });

    return res.json({
      displayName: data.display_name,
      shortName:
        data.address?.road ||
        data.address?.suburb ||
        data.address?.city ||
        "Unknown location",
      lat: parseFloat(lat),
      lng: parseFloat(lng),
    });
  } catch (err) {
    return res.status(500).json({ error: "Reverse geocoding failed" });
  }
});

module.exports = router;
