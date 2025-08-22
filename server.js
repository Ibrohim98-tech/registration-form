const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Static fayllarni serve qilish
app.use(express.static(path.join(__dirname)));

// Bosh sahifa
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Ro'yxatdan o'tish endpointi
app.post('/api/register', (req, res) => {
  const { username, email, password, passwordConfirm } = req.body;
  
  // MA'LUMOTLARNI KONSOLGA CHIQARISH
  console.log('=== YANGI RO\'YXATDAN O\'TISH SO\'ROVI ===');
  console.log('Vaqt:', new Date().toLocaleString('uz-UZ'));
  console.log('Ism:', username);
  console.log('Email:', email);
  console.log('Parol:', password);
  console.log('Parol tasdiq:', passwordConfirm);
  console.log('==========================================');
  
  // Validatsiya
  if (!username || !email || !password || !passwordConfirm) {
    console.log('❌ Xatolik: Barcha maydonlar to\'ldirilmagan');
    return res.status(400).json({
      success: false,
      message: "Barcha maydonlarni to'ldirish shart"
    });
  }
  
  if (password !== passwordConfirm) {
    console.log('❌ Xatolik: Parollar mos kelmadi');
    return res.status(400).json({
      success: false,
      message: "Parollar mos kelmadi"
    });
  }
  
  if (password.length < 6) {
    console.log('❌ Xatolik: Parol juda qisqa');
    return res.status(400).json({
      success: false,
      message: "Parol kamida 6 ta belgidan iborat bo'lishi kerak"
    });
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    console.log('❌ Xatolik: Email formati noto\'g\'ri');
    return res.status(400).json({
      success: false,
      message: "Yaroqli email manzilini kiriting"
    });
  }
  
  // Ma'lumotlarni saqlash
  const userData = {
    username,
    email,
    password,
    createdAt: new Date().toISOString()
  };
  
  // JSON fayliga yozish
  const filePath = path.join(__dirname, 'users.json');
  let users = [];
  
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf8');
      users = JSON.parse(data);
    }
    
    // Email takrorlanmasligini tekshirish
    if (users.some(user => user.email === email)) {
      console.log('❌ Xatolik: Email allaqachon mavjud');
      return res.status(400).json({
        success: false,
        message: "Bu email allaqachon ro'yxatdan o'tgan"
      });
    }
    
    users.push(userData);
    fs.writeFileSync(filePath, JSON.stringify(users, null, 2));
    
    console.log('✅ Yangi foydalanuvchi muvaffaqiyatli qo\'shildi:', username);
    
    res.status(200).json({
      success: true,
      message: "Ro'yxatdan o'tish muvaffaqiyatli yakunlandi",
      user: { username, email }
    });
  } catch (error) {
    console.error('❌ Server xatosi:', error);
    res.status(500).json({
      success: false,
      message: "Server xatosi: " + error.message
    });
  }
});

// Barcha foydalanuvchilarni ko'rsatish endpointi
app.get('/api/users', (req, res) => {
  try {
    const filePath = path.join(__dirname, 'users.json');
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf8');
      const users = JSON.parse(data);
      
      console.log('📊 Barcha foydalanuvchilar soni:', users.length);
      
      res.status(200).json({
        success: true,
        users: users
      });
    } else {
      res.status(200).json({
        success: true,
        users: [],
        message: "Hali hech qanday foydalanuvchi ro'yxatdan o'tmagan"
      });
    }
  } catch (error) {
    console.error('❌ Xatolik:', error);
    res.status(500).json({
      success: false,
      message: "Server xatosi: " + error.message
    });
  }
});

// Ma'lumotlarni tozalash endpointi
app.delete('/api/clear', (req, res) => {
  try {
    const filePath = path.join(__dirname, 'users.json');
    
    // Faylni tozalash
    fs.writeFileSync(filePath, JSON.stringify([], null, 2));
    
    console.log('✅ Barcha ma\'lumotlar o\'chirildi');
    
    res.status(200).json({
      success: true,
      message: "Barcha ma'lumotlar muvaffaqiyatli o'chirildi"
    });
  } catch (error) {
    console.error('❌ Xatolik:', error);
    res.status(500).json({
      success: false,
      message: "Server xatosi: " + error.message
    });
  }
});

// Serverni ishga tushirish
app.listen(PORT, () => {
  console.log(`🚀 Server ${PORT} portda ishga tushdi`);
  console.log(`🌐 Brauzerda oching: http://localhost:${PORT}`);
  console.log(`📝 Terminalni yopmang, ma'lumotlar shu yerda ko'rinadi`);
});