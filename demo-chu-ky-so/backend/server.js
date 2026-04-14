// Import các thư viện cần thiết
const express = require('express');
const cors = require('cors');
const crypto = require('crypto'); // Thư viện mật mã có sẵn của Node.js

const app = express();
app.use(cors()); // Cho phép Frontend gọi API
app.use(express.json()); // Xử lý dữ liệu JSON gửi lên

// 1. API: Tạo cặp khóa (Public Key & Private Key)
app.get('/api/generate-keys', (req, res) => {
    // Sử dụng thuật toán RSA với độ dài khóa 2048 bit
    const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
        modulusLength: 2048,
        publicKeyEncoding: { type: 'spki', format: 'pem' },
        privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
    });
    
    // Trả về cặp khóa cho người dùng
    res.json({ publicKey, privateKey });
});

// 2. API: Ký tin nhắn
app.post('/api/sign', (req, res) => {
    const { message, privateKey } = req.body;
    
    try {
        // Tạo đối tượng sign với thuật toán băm SHA-256
        const sign = crypto.createSign('SHA256');
        sign.update(message); // Đưa tin nhắn gốc vào
        sign.end();
        
        // Dùng Private Key để ký lên bản băm, xuất ra chuỗi Base64
        const signature = sign.sign(privateKey, 'base64');
        res.json({ signature });
    } catch (error) {
        res.status(400).json({ error: 'Lỗi ký tin nhắn. Vui lòng kiểm tra lại Private Key!' });
    }
});

// 3. API: Xác minh chữ ký
app.post('/api/verify', (req, res) => {
    const { message, signature, publicKey } = req.body;
    
    try {
        // Tạo đối tượng verify với thuật toán SHA-256 (phải giống lúc ký)
        const verify = crypto.createVerify('SHA256');
        verify.update(message); // Đưa tin nhắn nhận được vào
        verify.end();
        
        // Dùng Public Key để kiểm tra xem chữ ký có khớp với tin nhắn không
        const isValid = verify.verify(publicKey, signature, 'base64');
        res.json({ isValid });
    } catch (error) {
        res.status(400).json({ error: 'Lỗi hệ thống hoặc định dạng khóa không đúng!' });
    }
});

// Khởi chạy Server
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`✅ Backend đang chạy tại: http://localhost:${PORT}`);
});