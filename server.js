// server.js
const express = require("express");
const bodyParser = require("body-parser");
const dotenv = require("dotenv");
const mailchimp = require("@mailchimp/mailchimp_marketing");
const cors = require("cors");
const path = require("path");

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5500;

// Middlewares
app.use(cors({ origin: ["http://localhost:3000"], credentials: false }));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

// Mailchimp config
mailchimp.setConfig({
  apiKey: process.env.MAILCHIMP_API_KEY,
  server: process.env.MAILCHIMP_SERVER_PREFIX
});

// Serve the main page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "TASK2.1.html"));
});

// Subscribe endpoint
app.post("/subscribe", async (req, res) => {
  const { email, first_name = "", last_name = "" } = req.body || {};
  if (!email) return res.status(400).send("Email is required");

  try {
    await mailchimp.lists.addListMember(process.env.MAILCHIMP_LIST_ID, {
      email_address: email,
      status: "subscribed",
      merge_fields: { FNAME: first_name, LNAME: last_name }
    });
    res.send("You’ve been subscribed! Watch your inbox for a welcome email.");
  } catch (err) {
    console.error("Mailchimp error:", err.response?.body || err);
    res.status(500).send("Something went wrong. Please try again later.");
  }
});

app.listen(PORT, () =>
  console.log(`Server running at http://localhost:${PORT}`)
);
