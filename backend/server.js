// ============================================================
// server.js - Main entry point for the Portfolio Backend API
// ============================================================
// This file sets up the Express server, connects to MongoDB,
// and registers all API routes.

// Load environment variables from the .env file
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

// Import route files
const contactRoutes = require('./routes/contact');
const adminRoutes = require('./routes/admin');

// ─── Create Express App ────────────────────────────────────────
const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ────────────────────────────────────────────────
// CORS: Allow requests from the frontend (any origin for dev)
app.use(cors());

// Parse incoming JSON request bodies
app.use(express.json());

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files from the 'frontend' folder
// This means your HTML/CSS/JS files will be accessible
app.use(express.static(path.join(__dirname, '../frontend')));

// ─── Routes ───────────────────────────────────────────────────
// All contact form API routes (submit, etc.)
app.use('/api/contact', contactRoutes);

// All admin API routes (login, get messages, delete)
app.use('/api/admin', adminRoutes);

// Catch-all: serve the main index.html for any unknown routes
// (This helps with single-page app navigation)
app.get('*', (req, res) => {
  // Only serve HTML if the request doesn't look like an API call
  if (!req.path.startsWith('/api/')) {
    res.sendFile(path.join(__dirname, '../frontend', 'index.html'));
  } else {
    res.status(404).json({ message: 'API route not found' });
  }
});

// ─── Connect to MongoDB & Start Server ────────────────────────
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/portfolio';

console.log(`🗄️  Using MongoDB URI: ${MONGODB_URI}`);

const mongooseOptions = { };

mongoose
  .connect(MONGODB_URI, mongooseOptions)
  .then(() => {
    console.log('✅ Connected to MongoDB successfully!');
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
      console.log(`📂 Frontend: http://localhost:${PORT}`);
      console.log(`🔐 Admin Panel: http://localhost:${PORT}/admin/`);
    });
  })
  .catch((error) => {
    console.error('❌ MongoDB connection failed:', error.message);
    if (process.env.MONGODB_URI && process.env.MONGODB_URI.includes('+srv')) {
      console.error('💡 Tip: DNS SRV lookup for a `+srv` URI failed. Ensure DNS and network allow SRV lookups or use a standard `mongodb://` URI (e.g., mongodb://127.0.0.1:27017/portfolio)');
    } else {
      console.error('💡 Tip: Check your MONGODB_URI in the .env file');
    }
    process.exit(1);
  });
