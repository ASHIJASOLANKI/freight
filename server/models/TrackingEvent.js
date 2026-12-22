
const mongoose = require("mongoose");

const trackingEventSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true
    },

    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true
    },

    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle"
    },

    eventType: {
      type: String,
      enum: [
        "booking_confirmed",
        "booking_cancelled",
        "goods_loaded",
        "partially_loaded",
        "in_transit",
        "location_update",
        "goods_unloaded",
        "delivered",
        "delivery_failed"
      ],
      required: true
    },

    location: {
      type: String
    },

    latitude: {
      type: Number
    },

    longitude: {
      type: Number
    },

    description: {
      type: String
    },

    eventTime: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

trackingEventSchema.index({
  companyId: 1,
  bookingId: 1,
  eventTime: -1
});

module.exports = mongoose.model(
  "TrackingEvent",
  trackingEventSchema
);
