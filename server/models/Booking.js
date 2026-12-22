
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true
    },

    bookingId: {
      type: String,
      required: true
    },

    customerName: {
      type: String,
      required: true
    },

    customerPhone: {
      type: String
    },

    pickupLocation: {
      type: String,
      required: true
    },

    destination: {
      type: String,
      required: true
    },

    goodsDescription: {
      type: String,
      required: true
    },

    quantity: {
      type: Number,
      default: 0
    },

    bookingStatus: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "cancelled"
      ],
      default: "pending"
    },

    loadingStatus: {
      type: String,
      enum: [
        "not_loaded",
        "partially_loaded",
        "loaded"
      ],
      default: "not_loaded"
    },

    deliveryStatus: {
      type: String,
      enum: [
        "pending",
        "in_transit",
        "delivered",
        "failed"
      ],
      default: "pending"
    },

    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      default: null
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },

    expectedDeliveryDate: {
      type: Date
    },

    actualDeliveryDate: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

bookingSchema.index(
  { companyId: 1, bookingId: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "Booking",
  bookingSchema
);
