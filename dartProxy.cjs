const express = require("express");
const axios = require("axios");
const router = express.Router();
require("dotenv").config();

const DART_API_KEY = process.env.DART_API_KEY;

// /api/dart/list?corp_code=...&bgn_de=...&end_de=...
router.get("/dart/list", async (req, res) => {
  try {
    const params = { ...req.query, crtfc_key: DART_API_KEY };
    const response = await axios.get(
      "https://opendart.fss.or.kr/api/list.json",
      {
        params,
      }
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({
      error: "Failed to fetch DART disclosures",
      details: error.message,
    });
  }
});

module.exports = router;
