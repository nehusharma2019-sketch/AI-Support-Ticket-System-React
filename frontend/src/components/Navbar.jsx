import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark support-navbar">
      <div className="container-fluid px-3 px-md-5">

        {/* Brand */}
        <Link className="navbar-brand support-brand" to="/">
          <span className="support-brand-icon">🎧</span>
          <span>
            Support<span className="brand-highlight">Hub</span>
            <small>AI POWERED SUPPORT</small>
          </span>
        </Link>

        {/* Navigation */}
        <div className="d-flex align-items-center gap-3">

          {user ? (
            <>
              <div className="user-welcome">
                <div className="user-avatar">
                  {user.name?.charAt(0).toUpperCase() || "U"}
                </div>

                <div className="user-info">
                  <span>Welcome back,</span>
                  <strong>{user.name}</strong>
                </div>

                <span className="role-badge">
                  {user.role === "admin" ? "ADMIN" : "USER"}
                </span>
              </div>

              <button
                className="btn navbar-logout-btn"
                onClick={handleLogout}
              >
                ↪ Logout
              </button>
            </>
          ) : (
            <>
              <Link className="navbar-login-btn" to="/login">
                Login
              </Link>

              <Link className="navbar-register-btn" to="/register">
                Get Started →
              </Link>
            </>
          )}

        </div>
      </div>
    </nav>
  );
}

export default Navbar;