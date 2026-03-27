// ============================================================
// models/Contact.js - MongoDB Schema for Contact Messages
// ============================================================
// A "schema" is like a blueprint that tells MongoDB what
// fields each contact form message will have.

const mongoose = require('mongoose');

// Define the shape (schema) of a contact message document
const contactSchema = new mongoose.Schema(
  {
    // The person's name - required field
    username: {
      type: String,
      required: [true, 'Please provide your name'],
      trim: true,          // Removes extra spaces at start/end
      maxlength: [100, 'Name cannot be longer than 100 characters'],
    },

    // Email address - required and validated
    email: {
      type: String,
      required: [true, 'Please provide your email'],
      trim: true,
      lowercase: true,     // Store emails in lowercase
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address',
      ],
    },

    // The message body - required
    message: {
      type: String,
      required: [true, 'Please provide a message'],
      maxlength: [2000, 'Message cannot be longer than 2000 characters'],
    },

    // Whether admin has read this message
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    // timestamps: true automatically adds createdAt and updatedAt fields
    timestamps: true,
  }
);

// Create the model from the schema
// 'Contact' will become the 'contacts' collection in MongoDB
const Contact = mongoose.model('Contact', contactSchema);

// Export for use in other files
module.exports = Contact;
