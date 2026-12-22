
const mongoose = require("mongoose");

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    businessType: {
      type: String,
      default: "Goods Transportation"
    },

    contactEmail: {
      type: String,
      default: ""
    },

    contactPhone: {
      type: String,
      default: ""
    },

    address: {
      type: String,
      default: ""
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Company", companySchema);
