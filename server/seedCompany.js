
require("dotenv").config();

const mongoose = require("mongoose");
const Company = require("./models/Company");

async function seedCompany() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const company = await Company.findOneAndUpdate(
      { name: "Freight" },
      {
        $setOnInsert: {
          name: "Freight",
          businessType: "Goods Transportation",
          isActive: true
        }
      },
      {
        new: true,
        upsert: true
      }
    );

    console.log("Freight company created/found!");
    console.log("Company ID:", company._id.toString());

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedCompany();
