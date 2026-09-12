const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Temporary storage for testing
let bookings = [];

// Test backend
app.get("/", (req, res) => {
  res.json({
    message: "Co-op Connect Backend is running!"
  });
});

// CREATE BOOKING
app.post("/api/bookings", (req, res) => {
  const booking = {
    id: Date.now().toString(),
    ...req.body,
    status: "confirmed",
    createdAt: new Date().toISOString()
  };

  bookings.push(booking);

  console.log("New booking received:", booking);

  res.status(201).json({
    success: true,
    message: "Booking created successfully",
    booking: booking
  });
});

// GET ALL BOOKINGS
app.get("/api/bookings", (req, res) => {
  res.json({
    success: true,
    bookings: bookings
  });
});

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Co-op Connect backend running on http://localhost:${PORT}`);
});