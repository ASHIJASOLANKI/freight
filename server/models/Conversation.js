const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  sender: {
    type: String,
    enum: ["user", "bot"],
    required: true
  },

  text: {
    type: String,
    required: true,
    maxlength: 2000
  },

  timestamp: {
    type: Date,
    default: Date.now
  }
});

const conversationSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true
    },
    activeBookingId: {
      type: String,
      default: null
  },

    messages: [messageSchema]
  },
  {
    timestamps: true
  },
  
);

module.exports = mongoose.model(
  "Conversation",
  conversationSchema
);