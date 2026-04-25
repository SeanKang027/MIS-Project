// qbit-backend/index.js
const express = require('express');
const cors = require('cors'); // ✨ 這是關鍵，沒這行前端連不進來
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();

// 中間件設定
app.use(cors()); // ✨ 允許所有來源連線，解決「無法連線」問題
app.use(express.json());

// 模擬資料庫
const users = []; 
const JWT_SECRET = "qbit_secret_2026";

// 註冊 API
app.post('/api/register', async (req, res) => {
    try {
        const { account, password, role } = req.body;
        console.log(`收到註冊請求: ${account} [${role}]`); // 這裡可以幫妳在終端機檢查有沒有收到資料

        // 檢查帳號是否重複
        if (users.find(u => u.account === account)) {
            return res.status(400).json({ success: false, message: "帳號已存在" });
        }

        // 加密密碼
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // 存入陣列
        users.push({ account, password: hashedPassword, role });
        
        res.json({ success: true, message: "註冊成功" });
    } catch (err) {
        res.status(500).json({ success: false, message: "後端邏輯出錯" });
    }
});

// 登入 API
app.post('/api/login', async (req, res) => {
    try {
        const { account, password } = req.body;
        console.log(`收到登入請求: ${account}`);

        const user = users.find(u => u.account === account);
        if (!user) {
            return res.status(401).json({ success: false, message: "帳號不存在" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: "密碼錯誤" });
        }

        const token = jwt.sign({ account: user.account, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
        res.json({ success: true, token, role: user.role, account: user.account });
    } catch (err) {
        res.status(500).json({ success: false, message: "後端邏輯出錯" });
    }
});

// 修改帳號 ID API
app.post('/api/rename', async (req, res) => {
    try {
        const { account, newAccount } = req.body;
        if (!newAccount || newAccount.trim() === '') {
            return res.status(400).json({ success: false, message: "新 ID 不可為空" });
        }
        if (users.find(u => u.account === newAccount)) {
            return res.status(400).json({ success: false, message: "此 ID 已被使用" });
        }
        const user = users.find(u => u.account === account);
        if (!user) {
            return res.status(404).json({ success: false, message: "帳號不存在" });
        }
        user.account = newAccount.trim();
        res.json({ success: true, message: "ID 修改成功" });
    } catch (err) {
        res.status(500).json({ success: false, message: "後端邏輯出錯" });
    }
});

// 修改密碼 API
app.post('/api/change-password', async (req, res) => {
    try {
        const { account, currentPassword, newPassword } = req.body;

        const user = users.find(u => u.account === account);
        if (!user) {
            return res.status(404).json({ success: false, message: "帳號不存在" });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: "目前密碼錯誤" });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        res.json({ success: true, message: "密碼修改成功" });
    } catch (err) {
        res.status(500).json({ success: false, message: "後端邏輯出錯" });
    }
});

app.listen(3001, () => {
    console.log('🚀 門神啟動！伺服器運行在 http://localhost:3001');
});