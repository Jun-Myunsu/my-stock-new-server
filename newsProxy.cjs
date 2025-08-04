const express = require("express");
const axios = require("axios");
const cors = require("cors");
require("dotenv").config();

const router = express.Router();
const PORT = process.env.PORT || 4000;
const DEEPSEARCH_API_KEY = process.env.DEEPSEARCH_API_KEY;

router.use(cors());

// /api/news?symbol=005930&date=2024-04-25
router.get("/news", async (req, res) => {
  const { symbol, date } = req.query;
  console.log(`[프록시] /api/news 요청: symbol=${symbol}, date=${date}`);
  // 실제 딥서치 API로 나가는 URL도 출력
  const url = "https://api-v2.deepsearch.com/v1/articles";
  const params = {
    symbols: `KRX:${symbol}`,
    date_from: date,
    date_to: date,
    api_key: DEEPSEARCH_API_KEY,
    page_size: 5,
  };
  // const fullUrl = `${url}?symbols=KRX:${symbol}&date_from=${date}&date_to=${date}&api_key=${DEEPSEARCH_API_KEY}`;
  // console.log(`[프록시] 딥서치로 요청: ${fullUrl}`);

  if (!symbol || !date) {
    return res.status(400).json({ error: "Missing symbol or date parameter" });
  }

  try {
    const { data } = await axios.get(url, { params });
    // console.log(`[프록시] 딥서치 응답: ${JSON.stringify(data, null, 2)}`);
    // 기사 제목/링크만 추출
    const articles = (data.data || []).map((item) => ({
      title: item.title,
      content_url: item.content_url,
      publisher: item.publisher,
      published_at: item.published_at,
    }));
    res.json({ articles });
  } catch (error) {
    // 에러 응답 본문, 상태코드, 전체 에러 객체 출력
    // if (error.response) {
    //   console.error("딥서치 에러 상태코드:", error.response.status);
    //   console.error("딥서치 에러 데이터:", error.response.data);
    // } else {
    //   console.error("딥서치 에러:", error.message);
    // }
    res
      .status(500)
      .json({ error: "Failed to fetch news", details: error.message });
  }
});

// DART 프록시 라우터 추가
const dartProxy = require("./dartProxy.cjs");
router.use("/api", dartProxy);

module.exports = router;
