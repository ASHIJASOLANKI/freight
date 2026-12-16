const express = require("express");
const router = express.Router();

const Conversation = require("../models/Conversation");

// Initial business FAQ knowledge base
const faqs = [
  {
    keywords: ["hello", "hi", "hey"],
    answer: "Hello! Welcome to SmartSupport. How can I help you today?"
  },
  {
    keywords: ["order", "track", "delivery", "shipping"],
    answer: "You can track your order using your order ID. Please visit the Orders section on our website."
  },
  {
    keywords: ["refund", "money back"],
    answer: "Refunds are processed according to our refund policy. Please provide your order details or contact our support team."
  },
  {
    keywords: ["payment", "paid", "transaction"],
    answer: "For payment-related issues, please share your transaction reference with our support team. Never share your password or OTP."
  },
  {
    keywords: ["return", "exchange"],
    answer: "We can help you with returns and exchanges. Please check our return policy or contact our support team."
  },
  {
    keywords: ["thank", "thanks"],
    answer: "You're welcome! Is there anything else I can help you with?"
  }
];

// Match user message with available FAQs
function generateReply(message) {
  const text = message.toLowerCase();

  const matchedFAQ = faqs.find(faq =>
    faq.keywords.some(keyword => text.includes(keyword))
  );

  return matchedFAQ
    ? matchedFAQ.answer
    : "I'm sorry, I couldn't find an answer to that question. Please contact our human support team for further assistance.";
}

// Chat API
router.post("/", async (req, res) => {
  try {
    const { sessionId, message } = req.body;

    if (
      typeof sessionId !== "string" ||
      !/^[a-zA-Z0-9-]{1,100}$/.test(sessionId) ||
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 2000
    ) {
      return res.status(400).json({
        error: "Please provide a valid session ID and message."
      });
    }

    const userMessage = message.trim();

    let conversation = await Conversation.findOne({
      sessionId
    });

    if (!conversation) {
      conversation = new Conversation({
        sessionId,
        messages: []
      });
    }

    // Save customer message
    conversation.messages.push({
      sender: "user",
      text: userMessage
    });

    // Generate bot response
    const botReply = generateReply(userMessage);

    // Save bot response
    conversation.messages.push({
      sender: "bot",
      text: botReply
    });

    await conversation.save();

    return res.status(200).json({
      success: true,
      reply: botReply
    });

  } catch (error) {
    console.error("Chat API error:", error);

    res.status(500).json({
      error: "Something went wrong. Please try again."
    });
  }
});

module.exports = router;