const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

// POST /api/v1/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const customer = await Customer.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: 'customer', // Ignore any role sent by client
    });

    res.status(201).json({
      success: true,
      customer: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        role: customer.role,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const customer = await Customer.findOne({ email: email.toLowerCase() }).select('+password');
    if (!customer) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, customer.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: customer._id, role: customer.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.status(200).json({
      success: true,
      token,
      customer: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
        role: customer.role,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/auth/staff (Admin only - list agents and admins)
router.get('/staff', authGuard, authorize('admin'), async (req, res, next) => {
  try {
    const staff = await Customer.find({ role: { $in: ['agent', 'admin'] } }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, staff });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/auth/create-staff (Admin only - create agent or admin)
router.post('/create-staff', authGuard, authorize('admin'), async (req, res, next) => {
  try {
    const { name, email, password, phone, role } = req.body;
    if (!['agent', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be agent or admin' });
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const staff = await Customer.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role,
    });

    res.status(201).json({
      success: true,
      staff: {
        id: staff._id,
        name: staff.name,
        email: staff.email,
        phone: staff.phone,
        role: staff.role,
      },
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/v1/auth/staff/:id (Admin only - delete agent or admin)
router.delete('/staff/:id', authGuard, authorize('admin'), async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
    }
    const deleted = await Customer.findOneAndDelete({ _id: req.params.id, role: { $in: ['agent', 'admin'] } });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Staff account not found' });
    }
    res.status(200).json({ success: true, message: 'Staff account deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
