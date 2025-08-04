const express = require("express");
const cors = require("cors");
require("dotenv").config();

const newsProxy = require("./newsProxy.cjs");
const dartProxy = require("./dartProxy.cjs");
const geminiProxy = require("./geminiProxy.cjs");
const notionProxy = require("./notionProxy.cjs");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// 각각의 라우터를 등록
app.use("/api", newsProxy);
app.use("/api", dartProxy);
app.use("/api", geminiProxy);
app.use("/api", notionProxy);

app.listen(PORT, () => {
  console.log(`Proxy server running on port ${PORT}`);
});
