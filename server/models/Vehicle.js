
const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true
    },

    registrationNumber: {
      type: String,
      required: true,
      uppercase: true,
      trim: true
    },

    vehicleType: {
      type: String,
      default: "Truck"
    },

    capacityInKg: {
      type: Number,
      min: 0
    },

    driverName: {
      type: String,
      required: true
    },

    driverPhone: {
      type: String
    },

    currentLocation: {
      type: String,
      default: "Location not updated"
    },

    latitude: {
      type: Number
    },

    longitude: {
      type: Number
    },

    locationUpdatedAt: {
      type: Date
    },

    vehicleStatus: {
      type: String,
      enum: [
        "available",
        "assigned",
        "in_transit",
        "maintenance"
      ],
      default: "available"
    }
  },
  {
    timestamps: true
  }
);

vehicleSchema.index(
  { companyId: 1, registrationNumber: 1 },
  { unique: true }
);

module.exports = mongoose.model("Vehicle", vehicleSchema);
