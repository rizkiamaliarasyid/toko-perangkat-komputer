'use strict';

const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { generateToken } = require('../middleware/auth');

async function login(req, res) {
  const { email, username, password } = req.body;

  if (!password || (!email && !username)) {
    return res.status(400).json({
      success: false,
      message: 'Email/username dan password wajib diisi'
    });
  }

  try {
    let user = null;
    if (email) {
      user = User.findByEmail(email);
    } else {
      user = User.findByUsername(username);
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'Email/username atau password salah' });
    }

    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Email/username atau password salah' });
    }

    const token = generateToken({ id: user.id, username: user.username, email: user.email, role: user.role });

    return res.status(200).json({
      success: true,
      message: 'Login berhasil',
      data: {
        token,
        user: { id: user.id, username: user.username, email: user.email, role: user.role }
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server', error: err.message });
  }
}

async function getProfile(req, res) {
  const user = User.findById(req.user.id);
  if (!user) return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan' });
  const { password: _, ...userWithoutPassword } = user;
  return res.status(200).json({ success: true, data: userWithoutPassword });
}

module.exports = { login, getProfile };
