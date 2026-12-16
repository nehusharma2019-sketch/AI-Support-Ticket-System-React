import React, { useEffect, useMemo, useState } from "react";
import API from "../services/api";

function AdminDashboard() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [replies, setReplies] = useState({});
  const [sendingReply, setSendingReply] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const ticketsPerPage = 6;

  const fetchTickets = async () => {
    try {
      setLoading(true);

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

      const replyData = {};

      ticketList.forEach((ticket) => {
        replyData[ticket._id] =
          ticket.adminReply || ticket.aiSuggestedReply || "";
      });

      setReplies(replyData);
    } catch (error) {
      alert(error.response?.data?.message || "Unable to load tickets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, categoryFilter, priorityFilter]);

  const statistics = {
    total: tickets.length,
    open: tickets.filter((t) => t.status === "Open").length,
    progress: tickets.filter((t) => t.status === "In Progress").length,
    resolved: tickets.filter((t) => t.status === "Resolved").length,
    closed: tickets.filter((t) => t.status === "Closed").length,
  };

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const searchText = search.trim().toLowerCase();

      const ticketId = String(ticket._id || "").toLowerCase();
      const displayTicketId = `tkt-${ticketId}`;

      const matchesSearch =
        ticket.title?.toLowerCase().includes(searchText) ||
        ticket.description?.toLowerCase().includes(searchText) ||
        ticket.user?.name?.toLowerCase().includes(searchText) ||
        ticket.user?.email?.toLowerCase().includes(searchText) ||
        ticketId.includes(searchText) ||
        displayTicketId.includes(searchText);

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
  }, [tickets, search, statusFilter, categoryFilter, priorityFilter]);

  const totalPages = Math.ceil(filteredTickets.length / ticketsPerPage);
  const startIndex = (currentPage - 1) * ticketsPerPage;

  const paginatedTickets = filteredTickets.slice(
    startIndex,
    startIndex + ticketsPerPage
  );

  const updateStatus = async (ticketId, status) => {
    try {
      await API.put(`/tickets/${ticketId}/status`, { status });

      alert("Ticket status updated successfully!");

      await fetchTickets();
    } catch (error) {
      alert(error.response?.data?.message || "Status update failed.");
    }
  };

  const sendReply = async (ticketId) => {
    const adminReply = replies[ticketId];

    if (!adminReply || !adminReply.trim()) {
      alert("Please enter a reply.");
      return;
    }

    try {
      setSendingReply(ticketId);

      await API.put(`/tickets/${ticketId}/reply`, {
        adminReply: adminReply.trim(),
      });

      alert("Reply sent successfully!");

      await fetchTickets();
    } catch (error) {
      alert(error.response?.data?.message || "Reply failed.");
    } finally {
      setSendingReply("");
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

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setCategoryFilter("All");
    setPriorityFilter("All");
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
          <span className="dashboard-eyebrow">ADMIN CONTROL PANEL</span>
          <h2>Admin Dashboard</h2>
          <p>Monitor, manage and respond to customer support tickets.</p>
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

      {/* Search and Filters */}
      <div className="dashboard-panel mb-4">
        <div className="panel-heading">
          <div>
            <span className="panel-eyebrow">TICKET MANAGEMENT</span>
            <h4>Search & Filter Tickets</h4>
            <p>Find tickets by customer, ticket ID, status or category.</p>
          </div>

          <div className="panel-heading-icon">⌕</div>
        </div>

        <div className="row g-3">
          <div className="col-12 col-md-6">
            <input
              type="text"
              className="form-control"
              placeholder="Search ticket ID, title, customer or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="col-6 col-md-2">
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

          <div className="col-6 col-md-2">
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

          <div className="col-6 col-md-2">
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

      {/* Ticket List Heading */}
      <div className="ticket-section-heading">
        <div>
          <span className="panel-eyebrow">CUSTOMER REQUESTS</span>
          <h4>All Support Tickets</h4>
        </div>

        <span className="ticket-count">
          {filteredTickets.length} Tickets
        </span>
      </div>

      {/* Loading */}
      {loading && (
        <div className="dashboard-panel text-center py-5">
          <div className="spinner-border text-primary" />
          <p className="mt-3 text-muted">Loading tickets...</p>
        </div>
      )}

      {/* No Tickets */}
      {!loading && filteredTickets.length === 0 && (
        <div className="dashboard-panel empty-state">
          <div className="empty-state-icon">🎫</div>
          <h5>No Tickets Found</h5>
          <p>There are no tickets matching your filters.</p>
        </div>
      )}

      {/* Ticket Cards */}
      {!loading && (
        <div className="row g-4">
          {paginatedTickets.map((ticket) => (
            <div className="col-12 col-xl-6" key={ticket._id}>
              <div className="admin-ticket-card">

                {/* Ticket Header */}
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

                {/* Description */}
                <p className="ticket-description">
                  {ticket.description}
                </p>

                {/* Customer Details */}
                <div className="admin-ticket-details">
                  <div>
                    <span>Customer</span>
                    <strong>{ticket.user?.name || "User"}</strong>
                  </div>

                  <div>
                    <span>Email</span>
                    <strong>{ticket.user?.email || "Not available"}</strong>
                  </div>

                  <div>
                    <span>Category</span>
                    <strong>{ticket.category}</strong>
                  </div>

                  <div>
                    <span>Created</span>
                    <strong>{formatDate(ticket.createdAt)}</strong>
                  </div>
                </div>

                {/* Current Status */}
                <div className="ticket-status-row">
                  <span className="text-muted small">Current Status</span>

                  <span className={`badge ${getStatusClass(ticket.status)}`}>
                    {ticket.status}
                  </span>
                </div>

                {/* Update Status */}
                <div className="admin-action-section">
                  <label className="form-label">Update Ticket Status</label>

                  <select
                    className="form-select"
                    value={ticket.status}
                    onChange={(e) =>
                      updateStatus(ticket._id, e.target.value)
                    }
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>

                {/* AI Suggested Reply */}
                <div className="ai-reply-box">
                  <div className="ai-reply-heading">
                    <span>✨</span>
                    <div>
                      <strong>AI Suggested Reply</strong>
                      <p>Review or edit the reply before sending it.</p>
                    </div>
                  </div>

                  <textarea
                    className="form-control"
                    rows="4"
                    placeholder="Write your reply to the customer..."
                    value={replies[ticket._id] || ""}
                    onChange={(e) =>
                      setReplies((previousReplies) => ({
                        ...previousReplies,
                        [ticket._id]: e.target.value,
                      }))
                    }
                  />

                  {ticket.aiSuggestedReply && (
                    <small className="text-success d-block mt-2">
                      ✓ AI-generated suggestion available
                    </small>
                  )}

                  <button
                    className="btn btn-primary w-100 mt-3"
                    onClick={() => sendReply(ticket._id)}
                    disabled={sendingReply === ticket._id}
                  >
                    {sendingReply === ticket._id
                      ? "Sending Reply..."
                      : "Send Reply to Customer →"}
                  </button>
                </div>

                {/* Previous Reply */}
                {ticket.adminReply && (
                  <div className="admin-response">
                    <div className="admin-response-heading">
                      <span>✓</span>
                      <strong>Previous Admin Reply</strong>
                    </div>

                    <p>{ticket.adminReply}</p>
                  </div>
                )}

              </div>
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
  );
}

export default AdminDashboard;