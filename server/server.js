const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, ".env")
});

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

const chatRoutes = require("./routes/chatRoutes");

const app = express();

app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_URL
}));

app.use(express.json());

app.use("/api/chat", chatRoutes);

const transportRoutes = require("./routes/transportRoutes");
app.use("/api/transport", transportRoutes);

// Limit requests to prevent excessive API usage
app.use("/api/chat", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: "draft-8",
  legacyHeaders: false
}));


app.get("/", (req, res) => {
  res.send("Freight API is running!");
});


const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch(error => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });