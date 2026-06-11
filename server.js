const express = require('express');
const mysql = require('mysql2');
const cors = require('cors'); // 1. THÊM DÒNG NÀY Ở TRÊN CÙNG

const app = express();

app.use(cors()); // 2. THÊM DÒNG NÀY NGAY PHÍA DƯỚI APP = EXPRESS()
app.use(express.json());

// ... Các đoạn code kết nối CSDL và các API bên dưới giữ nguyên nguyên vẹn ...
// 1. Cấu hình kết nối đến CSDL XAMPP
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'web_ban_hang',
    port: process.env.DB_PORT || 3306
});

// Kiểm tra kết nối CSDL
db.connect((err) => {
    if (err) {
        console.error('Lỗi kết nối CSDL rồi bạn ơi: ' + err.message);
        return;
    }
    console.log('Đã kết nối vào Cơ sở dữ liệu web_ban_hang thành công!');
});

// 2. VIẾT API ĐẦU TIÊN: Lấy danh sách sản phẩm (Dành cho trang khách hàng)
app.get('/api/products', (req, res) => {
    const sqlCommand = "SELECT * FROM Products";
    
    db.query(sqlCommand, (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(results); // Trả về danh sách sản phẩm dưới dạng JSON cho Frontend
    });
});

// 3. Khởi chạy Server ở cổng số 3000
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server Backend đang chạy mượt mà tại cổng: ${PORT}`);
});

// 4. API ĐĂNG NHẬP ADMIN (Dành cho trang admin_login.html)
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body; // Lấy tài khoản, mật khẩu Admin gửi lên

    const sqlCommand = "SELECT * FROM Users WHERE username = ? AND password = ? AND role = 'admin'";
    
    db.query(sqlCommand, [username, password], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        if (results.length > 0) {
            // Nếu tìm thấy tài khoản khớp và là admin
            res.json({ success: true, message: "Đăng nhập thành công!", admin: results[0].username });
        } else {
            // Nếu sai tài khoản hoặc mật khẩu
            res.json({ success: false, message: "Sai tài khoản, mật khẩu hoặc bạn không có quyền truy cập!" });
        }
    });
});

// 5. API THÊM SẢN PHẨM MỚI (Dành cho trang quản lý của Admin)
app.post('/api/products/add', (req, res) => {
    const { product_name, price, image, description, category_id } = req.body;

    const sqlCommand = "INSERT INTO Products (product_name, price, image, description, category_id) VALUES (?, ?, ?, ?, ?)";
    
    db.query(sqlCommand, [product_name, price, image, description, category_id], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ success: true, message: "Thêm sản phẩm mới thành công!", newProductId: results.insertId });
    });
});

// 6. API LẤY DANH SÁCH DANH MỤC (Để nạp vào ô select chọn danh mục)
app.get('/api/categories', (req, res) => {
    const sqlCommand = "SELECT * FROM Categories";
    db.query(sqlCommand, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// 7. API XÓA SẢN PHẨM THEO ID (Dành cho chức năng quản lý danh sách sản phẩm)
app.delete('/api/products/:id', (req, res) => {
    const productId = req.params.id;
    const sqlCommand = "DELETE FROM Products WHERE product_id = ?";
    
    db.query(sqlCommand, [productId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, message: "Đã xóa sản phẩm thành công!" });
    });
});
