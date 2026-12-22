
const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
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

    amount: {
      type: Number,
      required: true,
      min: 0
    },

    paymentMethod: {
      type: String,
      enum: [
        "cash",
        "bank_transfer",
        "upi",
        "card",
        "other"
      ],
      default: "other"
    },

    paymentStatus: {
      type: String,
      enum: [
        "pending",
        "received",
        "failed",
        "refunded"
      ],
      default: "pending"
    },

    transactionId: {
      type: String,
      trim: true
    },

    paymentDate: {
      type: Date
    },

    remarks: {
      type: String
    }
  },
  {
    timestamps: true
  }
);

paymentSchema.index({ companyId: 1, bookingId: 1 });

module.exports = mongoose.model("Payment", paymentSchema);
