
const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const Booking = require("../models/Booking");
const Vehicle = require("../models/Vehicle");
const Payment = require("../models/Payment");
const TrackingEvent = require("../models/TrackingEvent");

const COMPANY_ID = process.env.FREIGHT_COMPANY_ID;

// GET /api/transport/booking/BK10001
router.get("/booking/:bookingId", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(COMPANY_ID)) {
      return res.status(500).json({
        success: false,
        error: "Freight company configuration is invalid."
      });
    }

    const booking = await Booking.findOne({
      companyId: COMPANY_ID,
      bookingId: req.params.bookingId
    }).lean();

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: "Booking not found."
      });
    }

    // Get truck details
    const vehicle = booking.vehicleId
      ? await Vehicle.findOne({
          _id: booking.vehicleId,
          companyId: COMPANY_ID
        }).lean()
      : null;

    // Get payment transactions
    const payments = await Payment.find({
      companyId: COMPANY_ID,
      bookingId: booking._id
    }).lean();

    const received = payments
      .filter(p => p.paymentStatus === "received")
      .reduce((sum, p) => sum + p.amount, 0);

    const refunded = payments
      .filter(p => p.paymentStatus === "refunded")
      .reduce((sum, p) => sum + p.amount, 0);

    const paymentReceived = received - refunded;
    const pendingAmount = Math.max(
      0,
      booking.totalAmount - paymentReceived
    );

    let paymentStatus = "unpaid";

    if (paymentReceived >= booking.totalAmount) {
      paymentStatus = "paid";
    } else if (paymentReceived > 0) {
      paymentStatus = "partially_paid";
    }

    // Get shipment tracking history
    const tracking = await TrackingEvent.find({
      companyId: COMPANY_ID,
      bookingId: booking._id
    })
      .sort({ eventTime: 1 })
      .lean();

    return res.json({
      success: true,

      booking: {
        bookingId: booking.bookingId,
        customerName: booking.customerName,
        pickupLocation: booking.pickupLocation,
        destination: booking.destination,
        goodsDescription: booking.goodsDescription,
        quantity: booking.quantity,
        bookingStatus: booking.bookingStatus,
        loadingStatus: booking.loadingStatus,
        deliveryStatus: booking.deliveryStatus
      },

      vehicle: vehicle
        ? {
            registrationNumber: vehicle.registrationNumber,
            driverName: vehicle.driverName,
            driverPhone: vehicle.driverPhone,
            currentLocation: vehicle.currentLocation,
            locationUpdatedAt: vehicle.locationUpdatedAt,
            vehicleStatus: vehicle.vehicleStatus
          }
        : null,

      payment: {
        totalAmount: booking.totalAmount,
        paymentReceived,
        pendingAmount,
        paymentStatus,
        transactions: payments
      },

      tracking
    });

  } catch (error) {
    console.error("Transport API error:", error);

    return res.status(500).json({
      success: false,
      error: "Unable to retrieve shipment information."
    });
  }
});

module.exports = router;
