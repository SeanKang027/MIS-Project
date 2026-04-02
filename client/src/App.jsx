import { useEffect, useState } from 'react'

function App() {
  const [message, setMessage] = useState("正在連線中...");

  useEffect(() => {
    // 呼叫後端 API
    fetch('http://localhost:5000/api/test')
      .then(res => res.json())
      .then(data => setMessage(data.message))
      .catch(err => setMessage("連線失敗：" + err.message));
  }, []);

  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <h1>前後端連線測試</h1>
      <p style={{ color: message.includes('成功') ? 'green' : 'red' }}>
        狀態：{message}
      </p>
    </div>
  )
}

export default App