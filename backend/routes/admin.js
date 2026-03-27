// ============================================================
// routes/admin.js - Admin Panel API Routes
// ============================================================
// Routes:
//   POST /api/admin/login       → Admin login (get token)
//   GET  /api/admin/messages    → Get all messages (protected)
//   DELETE /api/admin/messages/:id → Delete a message (protected)
//   PATCH /api/admin/messages/:id/read → Mark as read (protected)

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

const Contact = require('../models/Contact');
const authMiddleware = require('../middleware/auth');

// ─── POST /api/admin/login ────────────────────────────────────
// Admin provides username + password, gets a JWT token back
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required.',
      });
    }

    // Compare with env variables (simple admin auth)
    const isUsernameCorrect = username === process.env.ADMIN_USERNAME;
    const isPasswordCorrect = password === process.env.ADMIN_PASSWORD;

    if (!isUsernameCorrect || !isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password.',
      });
    }

    // Create a JWT token that expires in 24 hours
    // This token is like a "session pass" for the admin
    const token = jwt.sign(
      { username: process.env.ADMIN_USERNAME, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      message: 'Login successful!',
      token, // Send the token to the frontend
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
});

// ─── GET /api/admin/messages ──────────────────────────────────
// Fetch all contact messages. Protected: must be logged in.
router.get('/messages', authMiddleware, async (req, res) => {
  try {
    // Get all messages, newest first (-1 = descending order)
    const messages = await Contact.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch messages.' });
  }
});

// ─── DELETE /api/admin/messages/:id ──────────────────────────
// Delete a specific message by its MongoDB ID. Protected.
router.delete('/messages/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params; // Get the ID from the URL

    const deleted = await Contact.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Message not found.' });
    }

    res.json({ success: true, message: 'Message deleted successfully.' });
  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({ success: false, message: 'Failed to delete message.' });
  }
});

// ─── PATCH /api/admin/messages/:id/read ──────────────────────
// Mark a message as read. Protected.
router.patch('/messages/:id/read', authMiddleware, async (req, res) => {
  try {
    const updated = await Contact.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Message not found.' });
    }
    res.json({ success: true, message: 'Marked as read.', data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update message.' });
  }
});

module.exports = router;
