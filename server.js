const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

wss.on('connection', (ws) => {
  console.log('有一個網頁連線進來了！');
  ws.on('message', (message) => {
    if (message.toString() === 'ping') {
      ws.send('pong');
    }
  });
});

app.post('/api/notify', (req, res) => {
  const payload = req.body;
  console.log('收到釘釘通知:', payload);

  if (!payload || !payload.storeName) {
    return res.status(400).send('缺少 storeName');
  }

  // 將釘釘傳來的完整資料（包含 storeName 與 isTimeout）原封不動轉發給網頁
  const messageStr = JSON.stringify(payload);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(messageStr);
    }
  });

  res.status(200).send('OK');
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`伺服器運行在 Port ${PORT}`);
});
