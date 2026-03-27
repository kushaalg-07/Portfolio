// ============================================================
// routes/contact.js - Contact Form API Routes
// ============================================================
// This file handles everything related to the contact form.
// Route: POST /api/contact/submit  → Save a new message

const express = require('express');
const router = express.Router();

// Import the Contact model (our message blueprint)
const Contact = require('../models/Contact');

// ─── POST /api/contact/submit ──────────────────────────────────
// This runs when someone submits the contact form
// It saves the form data to MongoDB
router.post('/submit', async (req, res) => {
  try {
    // 1. Extract the form data from the request body
    const { username, email, message } = req.body;

    // 2. Basic validation: make sure all fields are present
    if (!username || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required: username, email, and message.',
      });
    }

    // 3. Check if message is too short
    if (message.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Message must be at least 10 characters long.',
      });
    }

    // 4. Create a new Contact document and save it to MongoDB
    const newContact = new Contact({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      message: message.trim(),
    });

    await newContact.save(); // Actually saves to the database

    // 5. Send a success response back to the frontend
    res.status(201).json({
      success: true,
      message: 'Your message has been sent successfully! I will get back to you soon.',
    });

  } catch (error) {
    // If something went wrong (like validation failed), send error
    console.error('Error saving contact message:', error);

    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: errors.join(', '),
      });
    }

    res.status(500).json({
      success: false,
      message: 'Something went wrong on the server. Please try again.',
    });
  }
});

module.exports = router;
