const authService = require('../services/auth.service');

const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    if (!['principal', 'teacher'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be principal or teacher' });
    }

    const user = await authService.register({ name, email, password, role });
    res.status(201).json({ success: true, message: 'User registered successfully', data: user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const data = await authService.login({ email, password });
    res.status(200).json({ success: true, message: 'Login successful', data });
  } catch (err) {
    res.status(401).json({ success: false, message: err.message });
  }
};

module.exports = { register, login };