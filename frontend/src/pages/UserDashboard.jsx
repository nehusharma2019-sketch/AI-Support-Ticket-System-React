import React, { useEffect, useMemo, useState } from "react";
import API from "../services/api";

function UserDashboard() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sortBy, setSortBy] = useState("latest");
  const [currentPage, setCurrentPage] = useState(1);

  const ticketsPerPage = 3;

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Technical",
    priority: "Medium",
  });

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/tickets");
      const data = response.data;

      const ticketList = Array.isArray(data)
        ? data
        : Array.isArray(data.tickets)
        ? data.tickets
        : data.ticket
        ? [data.ticket]
        : [];

      setTickets(ticketList);
    } catch (err) {
      setError("Unable to load tickets. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, categoryFilter, priorityFilter, sortBy]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);

      const response = await API.post("/tickets", formData);

      alert(response.data.message || "Ticket created successfully!");

      setFormData({
        title: "",
        description: "",
        category: "Technical",
        priority: "Medium",
      });

      await fetchTickets();
    } catch (err) {
      alert(err.response?.data?.message || "Ticket creation failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const statistics = {
    total: tickets.length,
    open: tickets.filter((t) => t.status === "Open").length,
    progress: tickets.filter((t) => t.status === "In Progress").length,
    resolved: tickets.filter((t) => t.status === "Resolved").length,
    closed: tickets.filter((t) => t.status === "Closed").length,
  };

  const filteredTickets = useMemo(() => {
    const result = tickets.filter((ticket) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        ticket.title?.toLowerCase().includes(searchText) ||
        ticket.description?.toLowerCase().includes(searchText) ||
        ticket._id?.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" || ticket.status === statusFilter;

      const matchesCategory =
        categoryFilter === "All" || ticket.category === categoryFilter;

      const matchesPriority =
        priorityFilter === "All" || ticket.priority === priorityFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory &&
        matchesPriority
      );
    });

    return [...result].sort((a, b) => {
      if (sortBy === "oldest") {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }

      if (sortBy === "highPriority") {
        const priorityOrder = {
          High: 3,
          Medium: 2,
          Low: 1,
        };

        return (
          (priorityOrder[b.priority] || 0) -
          (priorityOrder[a.priority] || 0)
        );
      }

      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [
    tickets,
    search,
    statusFilter,
    categoryFilter,
    priorityFilter,
    sortBy,
  ]);

  const totalPages = Math.ceil(filteredTickets.length / ticketsPerPage);
  const startIndex = (currentPage - 1) * ticketsPerPage;

  const paginatedTickets = filteredTickets.slice(
    startIndex,
    startIndex + ticketsPerPage
  );

  const getStatusClass = (status) => {
    switch (status) {
      case "Resolved":
        return "bg-success";
      case "In Progress":
        return "bg-warning text-dark";
      case "Closed":
        return "bg-secondary";
      default:
        return "bg-primary";
    }
  };

  const getPriorityClass = (priority) => {
    switch (priority) {
      case "High":
        return "bg-danger";
      case "Medium":
        return "bg-warning text-dark";
      default:
        return "bg-success";
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setCategoryFilter("All");
    setPriorityFilter("All");
    setSortBy("latest");
  };

  const stats = [
    { title: "Total Tickets", value: statistics.total, icon: "🎫", color: "blue" },
    { title: "Open Tickets", value: statistics.open, icon: "📂", color: "red" },
    { title: "In Progress", value: statistics.progress, icon: "⏳", color: "orange" },
    { title: "Resolved", value: statistics.resolved, icon: "✓", color: "green" },
    { title: "Closed", value: statistics.closed, icon: "🔒", color: "gray" },
  ];

  return (
    <div className="dashboard-page">

      {/* Header */}
      <div className="dashboard-header">
        <div>
          <span className="dashboard-eyebrow">CUSTOMER PORTAL</span>
          <h2>My Dashboard</h2>
          <p>Welcome back! Manage and track all your support requests.</p>
        </div>

        <button
          className="btn btn-outline-primary refresh-btn"
          onClick={fetchTickets}
          disabled={loading}
        >
          ↻ {loading ? "Refreshing..." : "Refresh Tickets"}
        </button>
      </div>

      {/* Statistics */}
      <div className="row g-3 mb-4">
        {stats.map((item) => (
          <div className="col-6 col-md-4 col-xl" key={item.title}>
            <div className="stat-card">
              <div className={`stat-icon ${item.color}`}>
                {item.icon}
              </div>

              <div>
                <p>{item.title}</p>
                <h3>{item.value}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">

        {/* Create Ticket */}
        <div className="col-12 col-xl-5">
          <div className="dashboard-panel create-ticket-panel">
            <div className="panel-heading">
              <div>
                <span className="panel-eyebrow">NEED HELP?</span>
                <h4>Create New Ticket</h4>
                <p>Tell us about the issue you're facing.</p>
              </div>

              <div className="panel-heading-icon">✉</div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Ticket Title</label>
                <input
                  type="text"
                  name="title"
                  className="form-control"
                  placeholder="e.g. Unable to login to my account"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Describe Your Issue</label>
                <textarea
                  name="description"
                  className="form-control"
                  rows="5"
                  placeholder="Explain your problem in detail..."
                  value={formData.description}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Category</label>
                  <select
                    name="category"
                    className="form-select"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    <option>Technical</option>
                    <option>Billing</option>
                    <option>Account</option>
                    <option>General</option>
                    <option>Other</option>
                  </select>
                </div>

                <div className="col-md-6 mb-3">
                  <label className="form-label">Priority</label>
                  <select
                    name="priority"
                    className="form-select"
                    value={formData.priority}
                    onChange={handleChange}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
              </div>

              <div className="ai-notice">
                <span>✨</span>
                <div>
                  <strong>AI-Powered Support</strong>
                  <p>AI will help categorize and prioritize your ticket.</p>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 submit-ticket-btn"
                disabled={submitting}
              >
                {submitting ? "Creating Ticket..." : "+ Submit Support Ticket"}
              </button>
            </form>
          </div>
        </div>

        {/* Ticket List */}
        <div className="col-12 col-xl-7">

          {/* Filters */}
          <div className="dashboard-panel mb-4">
            <div className="panel-heading">
              <div>
                <span className="panel-eyebrow">TICKET MANAGEMENT</span>
                <h4>Search & Filters</h4>
                <p>Find and manage your support requests.</p>
              </div>
            </div>

            <div className="row g-3">
              <div className="col-12">
                <input
                  type="text"
                  className="form-control"
                  placeholder="🔍 Search by title, description or Ticket ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="col-6">
                <select
                  className="form-select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <div className="col-6">
                <select
                  className="form-select"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="All">All Categories</option>
                  <option value="Technical">Technical</option>
                  <option value="Billing">Billing</option>
                  <option value="Account">Account</option>
                  <option value="General">General</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="col-6">
                <select
                  className="form-select"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <option value="All">All Priorities</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div className="col-6">
                <select
                  className="form-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="latest">Latest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="highPriority">High Priority First</option>
                </select>
              </div>

              <div className="col-12">
                <button
                  className="btn btn-outline-secondary btn-sm"
                  onClick={resetFilters}
                >
                  Clear All Filters
                </button>
              </div>
            </div>
          </div>

          {/* Ticket Heading */}
          <div className="ticket-section-heading">
            <div>
              <span className="panel-eyebrow">YOUR REQUESTS</span>
              <h4>My Support Tickets</h4>
            </div>

            <span className="ticket-count">
              {filteredTickets.length} Tickets
            </span>
          </div>

          {error && (
            <div className="alert alert-danger">{error}</div>
          )}

          {loading && (
            <div className="dashboard-panel text-center py-5">
              <div className="spinner-border text-primary" />
              <p className="mt-3 text-muted">Loading your tickets...</p>
            </div>
          )}

          {!loading && filteredTickets.length === 0 && (
            <div className="dashboard-panel empty-state">
              <div className="empty-state-icon">🎫</div>
              <h5>No Tickets Found</h5>
              <p>You don't have any matching support tickets.</p>
            </div>
          )}

          {!loading && (
            <div className="ticket-list">
              {paginatedTickets.map((ticket) => (
                <div className="ticket-card" key={ticket._id}>

                  <div className="ticket-card-top">
                    <div>
                      <span className="ticket-id">
                        TKT-{ticket._id}
                      </span>

                      <h5>{ticket.title}</h5>
                    </div>

                    <span className={`badge ${getPriorityClass(ticket.priority)}`}>
                      {ticket.priority} Priority
                    </span>
                  </div>

                  <p className="ticket-description">
                    {ticket.description}
                  </p>

                  <div className="ticket-meta">
                    <span>📁 {ticket.category}</span>
                    <span>📅 {formatDate(ticket.createdAt)}</span>
                  </div>

                  <div className="ticket-status-row">
                    <span className="text-muted small">Current Status</span>

                    <span className={`badge ${getStatusClass(ticket.status)}`}>
                      {ticket.status}
                    </span>
                  </div>

                  {ticket.adminReply ? (
                    <div className="admin-response">
                      <div className="admin-response-heading">
                        <span>✦</span>
                        <strong>Admin Response</strong>
                      </div>

                      <p>{ticket.adminReply}</p>
                    </div>
                  ) : (
                    <div className="waiting-response">
                      <span>⏳</span>
                      Waiting for admin response.
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <div className="pagination-container">
              <button
                className="btn btn-outline-primary"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => prev - 1)}
              >
                ← Previous
              </button>

              <span>
                Page <strong>{currentPage}</strong> of {totalPages}
              </span>

              <button
                className="btn btn-outline-primary"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((prev) => prev + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;