// controllers/authController.js

import crypto from "crypto";
import nodemailer from "nodemailer";
import { User } from "../models/user.js";

// Temporary in-memory stores (use Redis or a database for production)
const otpStore = {}; // Store OTPs for login
const checkoutOtps = {}; // Store OTPs for checkout

// OTP Configuration
const OTP_EXPIRATION_TIME = 5 * 60 * 1000; // 5 minutes in milliseconds

// Helper function to normalize email
const normalizeEmail = (email) => email.trim().toLowerCase();

// Login OTP Handlers (Unchanged)
export const sendOtp = async (req, res) => {
  const { username } = req.body;

  try {
    const user = await User.findOne({ username });

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    const email = user.email;
    if (!email) {
      return res
        .status(400)
        .json({ error: "No email associated with this user." });
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    otpStore[email] = otp;

    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: "qistronics679@gmail.com",
        pass: "nzmk xara kaeg xylt", // **Note:** Use environment variables for sensitive data in production
      },
    });

    const mailOptions = {
      from: "qistronics679@gmail.com",
      to: email,
      subject: "Your Login OTP",
      text: `Your OTP for login is: ${otp}`,
    };

    await transporter.sendMail(mailOptions);

    res.status(200).json({ message: "OTP sent to your email.", email }); // Include email in the response
  } catch (error) {
    console.error("Error sending OTP:", error);
    res.status(500).json({ error: "Failed to send OTP. Please try again." });
  }
};

export const verifyOtp = async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ error: "Email and OTP are required." });
  }

  if (!otpStore[email]) {
    return res.status(400).json({ error: "No OTP found for this email." });
  }

  if (otpStore[email] !== otp.trim()) {
    return res.status(400).json({ error: "Invalid OTP." });
  }

  delete otpStore[email];

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(404).json({ error: "User not found." });
  }

  const token = "your-jwt-token"; // Replace with actual token logic
  res.status(200).json({
    message: "OTP verified. Login successful.",
    token,
    role: user.role, // Include the user's role
    userId: user._id, // Include the user's ID if needed
    email: user.email, // Include the user's email if needed
    firstName: user.firstName, // Include the user's first name if needed
    surname: user.surname, // Include the user's surname if needed
  });
};

// ----------------------
// Checkout OTP Handlers (Corrected)
// ----------------------

export const checkoutSendOtp = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Email is required." });
  }

  const normalizedEmail = normalizeEmail(email);

  // Check if an OTP was recently sent and not expired
  const existingOtpData = checkoutOtps[normalizedEmail];
  if (
    existingOtpData &&
    Date.now() - existingOtpData.sentAt < OTP_EXPIRATION_TIME
  ) {
    return res.status(429).json({ error: "OTP already sent." });
  }

  try {
    const otp = crypto.randomInt(100000, 999999).toString();
    checkoutOtps[normalizedEmail] = {
      otp,
      sentAt: Date.now(),
      expiresAt: Date.now() + OTP_EXPIRATION_TIME,
    };

    // Configure Nodemailer
    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: "qistronics679@gmail.com",
        pass: "nzmk xara kaeg xylt", // **Note:** Use environment variables for sensitive data in production
      },
    });

    const mailOptions = {
      from: "qistronics679@gmail.com",
      to: normalizedEmail,
      subject: "Your Checkout OTP Code",
      text: `Your OTP for checkout is ${otp}. It will expire in 5 minutes.`,
    };

    await transporter.sendMail(mailOptions);

    console.log(`OTP sent to ${normalizedEmail}: ${otp}`); // For debugging in development
    res.status(200).json({ message: "OTP sent to your email." });
  } catch (error) {
    console.error("Error sending OTP:", error);
    res.status(500).json({ error: "Failed to send OTP. Please try again." });
  }
};

export const checkoutVerifyOtp = async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ error: "Email and OTP are required." });
  }

  const normalizedEmail = normalizeEmail(email);
  const storedData = checkoutOtps[normalizedEmail];

  console.log("Verifying Checkout OTP for email:", normalizedEmail);
  console.log("Stored OTP Data:", storedData);
  console.log("Received OTP:", otp);

  if (!storedData) {
    return res.status(400).json({ error: "No OTP found for this email." });
  }

  if (Date.now() > storedData.expiresAt) {
    delete checkoutOtps[normalizedEmail];
    return res
      .status(400)
      .json({ error: "OTP has expired. Please request a new one." });
  }

  // Ensure both OTPs are strings and trim any whitespace
  const receivedOtp = String(otp).trim();
  const storedOtp = String(storedData.otp).trim();

  console.log(
    "Comparing Stored OTP:",
    storedOtp,
    "with Received OTP:",
    receivedOtp
  );
  console.log("OTP Match:", storedOtp === receivedOtp);

  if (storedOtp !== receivedOtp) {
    return res.status(400).json({ error: "Invalid OTP. Please try again." });
  }

  delete checkoutOtps[normalizedEmail];
  res.status(200).json({ message: "OTP verified." });
};
