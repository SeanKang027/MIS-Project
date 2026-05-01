require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: /^http:\/\/localhost:\d+$/, methods: ['GET', 'POST'] },
});

app.use(cors());
app.use(express.json());

app.get('/api/test', (req, res) => {
  res.json({ message: '連線成功！來自 Node.js 的打招呼' });
});

app.use('/api/quiz', require('./routes/quiz'));
app.use('/api/generate', require('./routes/generate'));

require('./socket/gameSocket')(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`後端伺服器運行在 http://localhost:${PORT}`);
});
