const express = require("express");
const router = express.Router();

const {
  createTicket,
  getTickets,
  updateTicketStatus,
  replyToTicket,

  } = require("../controllers/ticketController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");

// User and Admin routes
router.post("/", protect, createTicket);
router.get("/", protect, getTickets);

// Admin-only routes
router.put("/:id/status", protect, adminOnly, updateTicketStatus);
router.put("/:id/reply", protect, adminOnly, replyToTicket);

module.exports = router;