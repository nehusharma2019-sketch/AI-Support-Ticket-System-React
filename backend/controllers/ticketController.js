const Ticket = require("../models/Ticket");
const { classifyTicket } = require("../services/aiService");

// Create a new ticket with AI classification
const createTicket = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Please provide title and description",
      });
    }

    let aiResult = null;

    try {
      aiResult = await classifyTicket(title, description);
    } catch (aiError) {
      console.log("AI unavailable. Using default ticket values.");
    }

    const allowedCategories = [
      "Technical",
      "Billing",
      "Account",
      "General",
      "Other",
    ];

    const allowedPriorities = ["Low", "Medium", "High"];

    const category = allowedCategories.includes(aiResult?.category)
      ? aiResult.category
      : "General";

    const priority = allowedPriorities.includes(aiResult?.priority)
      ? aiResult.priority
      : "Medium";

    const ticket = await Ticket.create({
      title,
      description,
      category,
      priority,
      user: req.user._id,
      aiSuggestedReply: aiResult?.suggestedReply || "",
    });

    res.status(201).json({
      success: true,
      message: "Ticket created successfully with AI classification",
      ticket,
      aiClassification: {
        category,
        priority,
        suggestedReply: aiResult?.suggestedReply || "",
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get tickets
const getTickets = async (req, res) => {
  try {
    let tickets;

    if (req.user.role === "admin") {
      tickets = await Ticket.find()
        .populate("user", "name email")
        .sort({ createdAt: -1 });
    } else {
      tickets = await Ticket.find({
        user: req.user._id,
      }).sort({ createdAt: -1 });
    }

    res.status(200).json({
      success: true,
      count: tickets.length,
      tickets,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update ticket status (Admin only)
const updateTicketStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Open",
      "In Progress",
      "Resolved",
      "Closed",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket status",
      });
    }

    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Ticket status updated successfully",
      ticket,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin reply
const replyToTicket = async (req, res) => {
  try {
    const { adminReply } = req.body;

    if (!adminReply || !adminReply.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide an admin reply",
      });
    }

    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { adminReply: adminReply.trim() },
      { new: true }
    );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Reply added successfully",
      ticket,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createTicket,
  getTickets,
  updateTicketStatus,
  replyToTicket,
};