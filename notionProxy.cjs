const express = require("express");
const axios = require("axios");
require("dotenv").config();

const router = express.Router();

router.use(express.json());

router.post("/notion/upload", async (req, res) => {
  try {
    const { messages } = req.body;
    
    // 마지막 질문과 답변만 추출
    const lastTwoMessages = messages.slice(-2);
    const userQuestion = lastTwoMessages.find(msg => msg.isUser)?.content || 'AI 주식 상담';
    const title = userQuestion.length > 50 ? userQuestion.substring(0, 50) + '...' : userQuestion;
    
    // 메시지를 블록 단위로 분할
    const createBlocks = (messages) => {
      const blocks = [];
      
      messages.forEach(msg => {
        const time = new Date(msg.timestamp).toLocaleTimeString('ko-KR');
        const role = msg.isUser ? '👤 사용자' : '🤖 AI';
        const header = `**${role} (${time})**\n`;
        const content = msg.content;
        
        // 헤더 블록
        blocks.push({
          object: "block",
          type: "paragraph",
          paragraph: {
            rich_text: [{
              type: "text",
              text: { content: header }
            }]
          }
        });
        
        // 내용을 1500자씩 분할
        const chunks = [];
        for (let i = 0; i < content.length; i += 1500) {
          chunks.push(content.slice(i, i + 1500));
        }
        
        chunks.forEach(chunk => {
          blocks.push({
            object: "block",
            type: "paragraph",
            paragraph: {
              rich_text: [{
                type: "text",
                text: { content: chunk }
              }]
            }
          });
        });
      });
      
      return blocks;
    };

    const notionData = {
      parent: { database_id: process.env.NOTION_DATABASE_ID },
      properties: {
        "Title": {
          title: [
            {
              text: {
                content: title
              }
            }
          ]
        },
        "Date": {
          date: {
            start: new Date().toISOString().split('T')[0]
          }
        }
      },
      children: createBlocks(lastTwoMessages)
    };

    const response = await axios.post(
      "https://api.notion.com/v1/pages",
      notionData,
      {
        headers: {
          "Authorization": `Bearer ${process.env.NOTION_TOKEN}`,
          "Content-Type": "application/json",
          "Notion-Version": "2022-06-28"
        }
      }
    );

    res.json({ 
      success: true, 
      pageId: response.data.id,
      url: response.data.url 
    });
  } catch (error) {
    console.error("=== Notion API Error Details ===");
    console.error("Error message:", error.message);
    console.error("Error response:", error.response?.data);
    console.error("Error status:", error.response?.status);
    
    res.status(500).json({ 
      error: "노션 업로드에 실패했습니다.",
      details: error.response?.data || error.message
    });
  }
});

module.exports = router;