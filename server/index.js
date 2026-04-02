const express = require('express');
const cors = require('cors'); // 記得安裝 npm install cors
const app = express();
const PORT = 5000;

app.use(cors()); // 允許跨域請求

app.get('/api/test', (req, res) => {
  res.json({ message: "連線成功！來自 Node.js 的打招呼" });
});

app.listen(PORT, () => {
  console.log(`後端伺服器運行在 http://localhost:${PORT}`);
});