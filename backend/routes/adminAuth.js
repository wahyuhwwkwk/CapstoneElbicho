const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

// Data admin baru
const ADMIN_CREDENTIALS = {
  username: 'warmindo',      // ✅ GANTI jadi warmindo
  password: 'warmindo123'    // ✅ GANTI jadi warmindo123
};

// Login admin
router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
    // Buat token JWT
    const token = jwt.sign(
      { username, role: 'admin' },
      process.env.JWT_SECRET || 'restoran-rahasia',
      { expiresIn: '8h' }
    );

    res.json({
      success: true,
      message: 'Login berhasil',
      token,
      user: { username, role: 'admin' }
    });
  } else {
    res.status(401).json({
      success: false,
      message: 'Username atau password salah'
    });
  }
});

module.exports = router;