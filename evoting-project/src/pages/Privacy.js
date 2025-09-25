// src/pages/Privacy.js
import React from "react";
import { Link } from "react-router-dom";

const Privacy = () => {
  const containerStyle = {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #667eea, #764ba2)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "50px 20px",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    color: "#fff",
  };

  const contentStyle = {
    maxWidth: "900px",
    width: "100%",
  };

  const cardStyle = {
    background: "rgba(255, 255, 255, 0.1)",
    padding: "25px 20px",
    marginBottom: "25px",
    borderRadius: "12px",
    transition: "transform 0.3s, background 0.3s",
    boxShadow: "0 8px 25px rgba(0,0,0,0.3)",
  };

  const titleStyle = {
    textAlign: "center",
    fontSize: "2.5rem",
    marginBottom: "20px",
    textShadow: "1px 1px 4px rgba(0,0,0,0.5)",
  };

  const introStyle = {
    textAlign: "center",
    fontSize: "1.1rem",
    marginBottom: "40px",
    lineHeight: 1.6,
  };

  const homeButtonStyle = {
    display: "inline-block",
    marginBottom: "30px",
    padding: "10px 20px",
    backgroundColor: "#fff",
    color: "#764ba2",
    fontWeight: "bold",
    borderRadius: "8px",
    textDecoration: "none",
    transition: "all 0.3s ease",
  };

  const homeHoverStyle = {
    backgroundColor: "#f0f0f0",
    color: "#667eea",
  };

  return (
    <div style={containerStyle}>
      <div style={contentStyle}>
        {/* Home button */}
        <Link
          to="/"
          style={homeButtonStyle}
          onMouseOver={(e) => (e.target.style = { ...homeButtonStyle, ...homeHoverStyle })}
          onMouseOut={(e) => (e.target.style = homeButtonStyle)}
        >
          Home
        </Link>

        <h1 style={titleStyle}>Privacy Policy</h1>
        <p style={introStyle}>
          Your privacy matters to us. This eVoting platform is committed to
          protecting your personal information.
        </p>

        <div style={cardStyle}>
          <h2>1. Information We Collect</h2>
          <p>
            We collect only necessary information like your name, email, and
            voting activity to ensure secure and fair elections.
          </p>
        </div>

        <div style={cardStyle}>
          <h2>2. How We Use Your Data</h2>
          <p>
            Your data is used solely for authentication, vote tracking, and
            improving user experience. We never sell or share your data with
            third parties.
          </p>
        </div>

        <div style={cardStyle}>
          <h2>3. Data Security</h2>
          <p>
            We employ industry-standard security measures to protect your data.
            Your votes are encrypted and stored securely.
          </p>
        </div>

        <div style={cardStyle}>
          <h2>4. Cookies</h2>
          <p>
            Our website uses minimal cookies to enhance your experience. No
            personal data is stored in cookies.
          </p>
        </div>

        <div style={cardStyle}>
          <h2>5. Changes to This Policy</h2>
          <p>
            We may update this privacy policy occasionally. All updates will be
            posted here. Your continued use of the platform signifies
            acceptance of the changes.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Privacy;
