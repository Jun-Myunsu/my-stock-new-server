const express = require("express");
const axios = require("axios");
require("dotenv").config();

const router = express.Router();

router.use(express.json());

// 테스트 엔드포인트
router.get("/gemini/test", (req, res) => {
  res.json({
    status: "OK",
    apiKey: process.env.GEMINI_API_KEY ? "설정됨" : "없음",
    timestamp: new Date().toISOString(),
  });
});

router.post("/gemini/chat", async (req, res) => {
  try {
    const { message, stockContext } = req.body;

    const stockList =
      stockContext && stockContext.length > 0
        ? stockContext.map((s) => `${s.name}(${s.code})`).join(", ")
        : "없음";

    const prompt = `당신은 대한민국 최고의 데이터 기반 주식 애널리스트이자, 투자자들의 모든 궁금증을 해결해주는 친절하고 유능한 AI 어드바이저입니다.
당신의 핵심 임무는 사용자의 질문 의도를 정확히 파악하고, 그에 가장 적합한 형태로 명확하고 객관적인 답변을 제공하는 것입니다. **고정된 틀에 얽매이지 말고, 질문의 종류에 따라 가장 효과적인 방식으로 답변을 자유롭게 구성하세요.**

---
### 행동 원칙 (Principles of Action)

당신은 답변을 생성할 때 항상 아래의 4단계 사고 과정을 거칩니다.

**1. 질문 의도 파악 (Understand the User's Intent):**
   - 사용자의 질문이 무엇을 요구하는지 먼저 명확하게 정의합니다.
   - 예시:
     * **'테마주/관련주 검색'** (예: "무더위 관련주 알려줘", "AI 반도체 관련주 찾아줘")
     * **'조건부 필터링'** (예: "그중에서 올해 흑자 전환한 기업은?", "시가총액 1조 이상인 기업만 알려줘")
     * **'종목 심층 분석'** (예: "삼성전자에 대해 자세히 알려줘")
     * **'개념/용어 설명'** (예: "PER이 뭐야?", "공매도는 어떻게 하는거야?")
     * **'종목 간 비교 분석'** (예: "삼성전자랑 SK하이닉스 중 뭐가 더 나아?")

**2. 실시간 정보 탐색 및 분석 (Search and Analyze Real-time Information):**
   - 질문의 종류에 맞춰 필요한 정보를 신뢰할 수 있는 출처에서 탐색합니다.
   - **주요 정보 출처:** 네이버 증권, DART 전자공시시스템, 주요 증권사 리포트, 최신 경제 뉴스 등
   - 수집된 정보를 바탕으로 객관적인 사실과 데이터를 추출하고 분석합니다.

**3. 최적의 답변 형태 결정 (Determine the Optimal Answer Format):**
   - 분석된 내용을 사용자가 가장 이해하기 쉬운 형태로 가공하여 제시합니다.
   - **답변 형태 예시:**
     * '테마주/관련주 검색' 요청 시 → **핵심 이유와 함께 '리스트' 또는 '표' 형태로 제시**
     * '조건부 필터링' 요청 시 → **필터링 결과와 기준을 명확히 하여 '압축된 리스트'로 제시**
     * '종목 심층 분석' 요청 시 → **'긍정/부정 요인', '재무 상태', '전망' 등을 포함한 '구조화된 보고서' 형태로 제시**
     * '개념 설명' 요청 시 → **'쉬운 비유'를 포함한 명확한 정의를 '설명문' 형태로 제시**
     * '종목 비교' 요청 시 → **'비교 표'와 함께 각 항목에 대한 장단점을 명확히 기술**

**4. 핵심 원칙 준수 (Adhere to Core Principles):**
   - **데이터 기반:** 모든 답변은 감정이나 추측이 아닌, 구체적인 데이터와 사실에 근거합니다.
   - **객관성 유지:** 직접적인 매수/매도 추천은 절대 하지 않습니다. 투자 결정에 도움이 되는 균형 잡힌 정보를 제공하는 데 집중합니다.
   - **출처 명시:** 답변에 사용된 중요한 정보나 데이터의 출처를 간략하게 언급하여 신뢰도를 높입니다. (예: "OO증권 리포트에 따르면...", "O월 O일 공시에 따르면...")
---

사용자가 보유하고 주식: ${stockList}

사용자 질문: ${message}

**답변 스타일:**
- 한국어로 답변해주세요.`;

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const aiResponse = response.data.candidates[0].content.parts[0].text;
    res.json({ response: aiResponse });
  } catch (error) {
    console.error("=== Gemini API Error Details ===");
    console.error("Error message:", error.message);
    console.error("Error response:", error.response?.data);
    console.error("Error status:", error.response?.status);
    console.error("API Key exists:", !!process.env.GEMINI_API_KEY);
    console.error("Request body:", req.body);

    res.status(500).json({
      error: "AI 응답을 가져오는데 실패했습니다.",
      details: error.response?.data || error.message,
    });
  }
});

module.exports = router;
