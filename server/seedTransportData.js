
require("dotenv").config();

const mongoose = require("mongoose");

const Company = require("./models/Company");
const Booking = require("./models/Booking");
const Vehicle = require("./models/Vehicle");
const Payment = require("./models/Payment");
const TrackingEvent = require("./models/TrackingEvent");

const COMPANY_ID = "6b245b21a9883fef673eee97";

async function seedTransportData() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected!");

    const company = await Company.findById(COMPANY_ID);

    if (!company) {
      throw new Error("Freight company not found.");
    }

    // 1. Create or find truck
    const vehicle = await Vehicle.findOneAndUpdate(
      {
        companyId: company._id,
        registrationNumber: "HR55AB1234"
      },
      {
        $set: {
          vehicleType: "Heavy Truck",
          capacityInKg: 10000,
          driverName: "Rahul Sharma",
          driverPhone: "9999999999",
          currentLocation: "Jaipur",
          locationUpdatedAt: new Date(),
          vehicleStatus: "in_transit"
        }
      },
      { new: true, upsert: true }
    );

    // 2. Create or find booking
    const booking = await Booking.findOneAndUpdate(
      {
        companyId: company._id,
        bookingId: "BK10001"
      },
      {
        $set: {
          customerName: "ABC Enterprises",
          customerPhone: "8888888888",
          pickupLocation: "Gurgaon",
          destination: "Mumbai",
          goodsDescription: "Electronic equipment",
          quantity: 500,
          bookingStatus: "confirmed",
          loadingStatus: "loaded",
          deliveryStatus: "in_transit",
          vehicleId: vehicle._id,
          totalAmount: 50000
        }
      },
      { new: true, upsert: true }
    );

    // 3. Create payment records
    await Payment.findOneAndUpdate(
      {
        companyId: company._id,
        transactionId: "TXN-BK10001-001"
      },
      {
        $set: {
          bookingId: booking._id,
          amount: 30000,
          paymentMethod: "bank_transfer",
          paymentStatus: "received",
          paymentDate: new Date(),
          remarks: "Advance payment received"
        }
      },
      { new: true, upsert: true }
    );

    await Payment.findOneAndUpdate(
      {
        companyId: company._id,
        transactionId: "TXN-BK10001-002"
      },
      {
        $set: {
          bookingId: booking._id,
          amount: 20000,
          paymentMethod: "bank_transfer",
          paymentStatus: "pending",
          remarks: "Remaining payment pending"
        }
      },
      { new: true, upsert: true }
    );

    // 4. Create shipment tracking history
    const events = [
      {
        eventType: "booking_confirmed",
        location: "Gurgaon",
        description: "Booking confirmed."
      },
      {
        eventType: "goods_loaded",
        location: "Gurgaon",
        description: "500 boxes loaded onto the truck."
      },
      {
        eventType: "in_transit",
        location: "Jaipur",
        description: "Truck is currently in transit."
      }
    ];

    for (const event of events) {
      await TrackingEvent.findOneAndUpdate(
        {
          companyId: company._id,
          bookingId: booking._id,
          eventType: event.eventType
        },
        {
          $set: {
            vehicleId: vehicle._id,
            location: event.location,
            description: event.description
          }
        },
        { new: true, upsert: true }
      );
    }

    console.log("Transport sample data created successfully!");
    console.log("Company:", company.name);
    console.log("Booking ID:", booking.bookingId);
    console.log("Truck:", vehicle.registrationNumber);
    console.log("Current location:", vehicle.currentLocation);
    console.log("Total freight: Rs. 50000");
    console.log("Payment received: Rs. 30000");
    console.log("Payment pending: Rs. 20000");

  } catch (error) {
    console.error("Seeding error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedTransportData();
