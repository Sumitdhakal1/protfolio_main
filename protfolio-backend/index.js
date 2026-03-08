import express from "express";
import cors from "cors";
import nodemailer from "nodemailer";

import dotenv from "dotenv";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 3001;
app.use(express.json());

app.use(
  cors({
    origin: process.env.BASE_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

const createTransporter = () => {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
};

app.post("/api/contact", async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({
      success: false,
      error: "All fields are required",
    });
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      error: "Please provide a valid email address.",
    });
  }

  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"Contact form" <${process.env.SMTP_USER}>`,
      to: process.env.SMTP_USER,
      subject: `[Contact] ${subject}`,

      text: `New message from your contact form:
       Name: ${name},
       email: ${email},
       subject: ${subject},
       message:${message}
       `,
    };
    await transporter.sendMail(mailOptions);

    res.json({
      success: true,
      message: "succesfuly sent message",
    });
  } catch (error) {
    console.log("email error", error);
    res.status(500).json({
      success: false,
      error: "Failed to send email. Please try again later.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
