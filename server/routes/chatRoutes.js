
const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const Conversation = require("../models/Conversation");
const Booking = require("../models/Booking");
const Vehicle = require("../models/Vehicle");
const Payment = require("../models/Payment");
const TrackingEvent = require("../models/TrackingEvent");

const {
  generateAIReply
} = require("../services/aiService");

const COMPANY_ID = process.env.FREIGHT_COMPANY_ID;

// Retrieve booking information from MongoDB
async function getTransportData(bookingId) {

  const booking = await Booking.findOne({
    companyId: COMPANY_ID,
    bookingId
  }).lean();

  if (!booking) {
    return null;
  }

  const vehicle = booking.vehicleId
    ? await Vehicle.findOne({
        _id: booking.vehicleId,
        companyId: COMPANY_ID
      }).lean()
    : null;

  const payments = await Payment.find({
    companyId: COMPANY_ID,
    bookingId: booking._id
  }).lean();

  const tracking = await TrackingEvent.find({
    companyId: COMPANY_ID,
    bookingId: booking._id
  })
    .sort({ eventTime: 1 })
    .lean();

  const received = payments
    .filter(p => p.paymentStatus === "received")
    .reduce((sum, p) => sum + p.amount, 0);

  const refunded = payments
    .filter(p => p.paymentStatus === "refunded")
    .reduce((sum, p) => sum + p.amount, 0);

  const netReceived = received - refunded;

  return {
    booking: {
      bookingId: booking.bookingId,
      customerName: booking.customerName,
      pickupLocation: booking.pickupLocation,
      destination: booking.destination,
      goodsDescription: booking.goodsDescription,
      quantity: booking.quantity,
      bookingStatus: booking.bookingStatus,
      loadingStatus: booking.loadingStatus,
      deliveryStatus: booking.deliveryStatus,
      totalAmount: booking.totalAmount
    },

    vehicle: vehicle
      ? {
          registrationNumber: vehicle.registrationNumber,
          currentLocation: vehicle.currentLocation,
          locationUpdatedAt: vehicle.locationUpdatedAt,
          vehicleStatus: vehicle.vehicleStatus
        }
      : null,

    payment: {
      totalAmount: booking.totalAmount,
      paymentReceived: netReceived,
      pendingAmount: Math.max(
        0,
        booking.totalAmount - netReceived
      )
    },

    tracking: tracking.map(event => ({
      eventType: event.eventType,
      location: event.location,
      description: event.description,
      eventTime: event.eventTime
    }))
  };
}

// POST /api/chat
router.post("/", async (req, res) => {
  try {
    const { sessionId, message } = req.body;

    if (
      typeof sessionId !== "string" ||
      !/^[a-zA-Z0-9-]{1,100}$/.test(sessionId) ||
      typeof message !== "string" ||
      !message.trim() ||
      message.trim().length > 2000
    ) {
      return res.status(400).json({
        success: false,
        error: "Invalid session ID or message."
      });
    }

    if (!mongoose.Types.ObjectId.isValid(COMPANY_ID)) {
      return res.status(500).json({
        success: false,
        error: "Company configuration is invalid."
      });
    }

    const cleanMessage = message.trim();

    let conversation = await Conversation.findOne({
      sessionId
    });

    if (!conversation) {
      conversation = new Conversation({
        sessionId,
        messages: [],
        activeBookingId: null
      });
    }

    // Check whether customer supplied a new booking ID
    const match = cleanMessage.match(/\bBK\d+\b/i);

    let bookingId;

    if (match) {
      // Use the newly supplied booking ID
      bookingId = match[0].toUpperCase();
    } else {
      // Reuse the previous booking ID
      bookingId = conversation.activeBookingId;
    }

    conversation.messages.push({
      sender: "user",
      text: cleanMessage
    });

    // Retrieve booking data
    let transportData = null;

    if (bookingId) {
      transportData = await getTransportData(bookingId);
    }

    if (transportData) {
      conversation.activeBookingId = bookingId;
    } else if (match) {
      // Explicit but unknown booking ID:
      // Do not fall back to an older booking.
      conversation.activeBookingId = null;
    } else if (bookingId) {
      conversation.activeBookingId = null;
    }

    // Keep recent conversation history
    const history = conversation.messages.slice(-12);

    const botReply = await generateAIReply(
      history,
      transportData
    );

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
    console.error("Chat Error:", error);

    return res.status(500).json({
      success: false,
      error: "Support assistant is temporarily unavailable."
    });
  }
});

module.exports = router;
