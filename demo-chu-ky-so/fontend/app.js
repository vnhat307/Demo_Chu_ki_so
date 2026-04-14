const API_URL = 'http://localhost:3000/api';

// Hàm hiển thị thông báo Toast đẹp mắt
function showToast(message) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fa-solid fa-bell"></i> ${message}`;
    container.appendChild(toast);
    
    // Tự động ẩn sau 3 giây
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Copy Text
function copyToClipboard(elementId) {
    const el = document.getElementById(elementId);
    el.select();
    document.execCommand('copy');
    showToast('Đã copy vào bộ nhớ tạm!');
}

// 1. TẠO CẶP KHÓA
document.getElementById('btnGenerateKeys').addEventListener('click', async () => {
    showToast('Đang tạo cặp khóa RSA 2048-bit...');
    try {
        const response = await fetch(`${API_URL}/generate-keys`);
        const data = await response.json();
        
        document.getElementById('privateKey').value = data.privateKey;
        document.getElementById('publicKey').value = data.publicKey;
        showToast('Tạo khóa thành công!');
    } catch (error) {
        alert('Lỗi kết nối Backend. Hãy chắc chắn Server Node.js đang chạy!');
    }
});

// 2. KÝ TIN NHẮN
document.getElementById('btnSign').addEventListener('click', async () => {
    const privateKey = document.getElementById('privateKey').value;
    const message = document.getElementById('messageOrigin').value;

    if (!privateKey || !message) {
        alert('Vui lòng tạo khóa và nhập tin nhắn gốc!');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/sign`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message, privateKey })
        });
        const data = await response.json();

        if (data.error) throw new Error(data.error);

        // Hiển thị chữ ký
        document.getElementById('signatureOutput').value = data.signature;
        
        // Mô phỏng việc gửi qua mạng: Tự động điền dữ liệu sang form Người nhận
        document.getElementById('messageReceived').value = message;
        document.getElementById('signatureReceived').value = data.signature;
        
        // Reset bảng kết quả nếu có
        document.getElementById('resultBox').classList.add('hidden');
        showToast('Ký thành công! Đã chuyển dữ liệu sang người nhận.');
    } catch (error) {
        alert(error.message);
    }
});

// 3. XÁC MINH CHỮ KÝ (VÀ DEMO HACK)
document.getElementById('btnVerify').addEventListener('click', async () => {
    const publicKey = document.getElementById('publicKey').value;
    const messageReceived = document.getElementById('messageReceived').value;
    const signatureReceived = document.getElementById('signatureReceived').value;

    if (!publicKey || !messageReceived || !signatureReceived) {
        alert('Thiếu thông tin để xác minh!');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: messageReceived, signature: signatureReceived, publicKey })
        });
        const data = await response.json();

        const resultBox = document.getElementById('resultBox');
        const resultIcon = document.getElementById('resultIcon');
        const resultText = document.getElementById('resultText');
        
        resultBox.classList.remove('hidden', 'valid', 'invalid');

        if (data.isValid) {
            // Trường hợp tin nhắn nguyên vẹn
            resultBox.classList.add('valid');
            resultIcon.innerHTML = '<i class="fa-solid fa-shield-check"></i>';
            resultText.innerText = 'XÁC MINH THÀNH CÔNG!\nTin nhắn nguyên vẹn và chuẩn xác từ người gửi.';
        } else {
            // Trường hợp bị sinh viên demo hack (sửa tin nhắn)
            resultBox.classList.add('invalid');
            resultIcon.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i>';
            resultText.innerText = 'CẢNH BÁO BẢO MẬT!\nChữ ký không khớp. Dữ liệu đã bị thay đổi trên đường truyền!';
        }
    } catch (error) {
        alert('Lỗi xác minh!');
    }
});