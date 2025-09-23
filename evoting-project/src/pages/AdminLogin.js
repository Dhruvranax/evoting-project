import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./register.css";

function AdminLogin() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState({ text: "", type: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage({ text: "", type: "" });

    if (!form.email || !form.password) {
      setMessage({ text: "All fields are required", type: "error" });
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ text: data.message, type: "success" });
        // Save admin in localStorage
        localStorage.setItem("admin", JSON.stringify(data.admin));

        // Redirect after 1s
        setTimeout(() => {
          navigate("/AdminDashboard"); // make admin-dashboard route
        }, 1000);
      } else {
        setMessage({ text: data.message || "Login failed", type: "error" });
      }
    } catch (err) {
      console.error("Admin Login Error:", err);
      setMessage({ text: "Server error. Try again later.", type: "error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-container">
        <div className="register-card">
          <div className="register-header">
            <h2>Admin Login</h2>
            <p>Enter your credentials to access admin panel</p>
          </div>

          <form onSubmit={handleLogin}>
            {/* Email */}
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                className="form-control"
                value={form.email}
                onChange={handleInputChange}
                required
              />
            </div>

            {/* Password */}
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                className="form-control"
                value={form.password}
                onChange={handleInputChange}
                required
              />
            </div>

            {/* Message */}
            {message.text && (
              <div className={`alert alert-${message.type === "error" ? "danger" : "success"}`}>
                {message.text}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
              {isSubmitting ? "Processing..." : "Login"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;
