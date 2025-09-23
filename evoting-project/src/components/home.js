// src/pages/HomePage.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './HomePage.css';

function HomePage() {
  const [activeElections, setActiveElections] = useState([]);
  const [upcomingElections, setUpcomingElections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalVotes: 0,
    activeElections: 0,
    registeredVoters: 0
  });

  // ✅ User state (loaded from localStorage if available)
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Load user from localStorage
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    const fetchData = async () => {
      setIsLoading(true);

      try {
        await new Promise(resolve => setTimeout(resolve, 1000));

        const mockActive = [
          {
            id: 1,
            title: "Student Union Election 2025",
            description: "Vote for your student representatives",
            startDate: "2025-10-15",
            endDate: "2025-10-22",
            image: "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=500&q=80"
          },
          {
            id: 2,
            title: "Faculty Board Election",
            description: "Select your faculty representatives",
            startDate: "2025-10-10",
            endDate: "2025-10-17",
            image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=500&q=80"
          }
        ];

        const mockUpcoming = [
          {
            id: 3,
            title: "Alumni Association Election",
            description: "Vote for alumni leadership positions",
            startDate: "2025-11-05",
            image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=500&q=80"
          }
        ];

        setActiveElections(mockActive);
        setUpcomingElections(mockUpcoming);
        setStats({
          totalVotes: 12453,
          activeElections: 2,
          registeredVoters: 18765
        });
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="home-page">

      {/* ✅ Navbar with user profile */}
      <header className="d-flex justify-content-between align-items-center p-3 bg-dark text-white">
        <h2 className="m-0">E-Voting</h2>
        <div className="d-flex align-items-center">
          <span className="me-2">{user ? user.name : "Guest"}</span>
          <img
            src={user ? user.avatar : "https://cdn-icons-png.flaticon.com/512/149/149071.png"}
            alt="profile"
            className="rounded-circle border"
            width="40"
            height="40"
          />
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>Your Voice Matters</h1>
          <p className="lead">Secure, accessible, and transparent online voting for your community</p>
          <div className="hero-buttons">
            <Link to="/login" className="btn btn-primary btn-lg">
              Login In to Vote
            </Link>
            <Link to="/register" className="btn btn-outline-light btn-lg">
              Register Now
            </Link>
            {/* ✅ New Admin Login Button */}
            <Link to="/AdminRegister" className="btn btn-warning btn-lg ms-2">
              Login as Admin
            </Link>
          </div>
        </div>
        <div className="hero-overlay"></div>
      </section>

      {/* Active Elections */}
      <section className="elections-section">
        <div className="container">
          <h2 className="section-title">Active Elections</h2>
          {isLoading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : activeElections.length > 0 ? (
            <div className="row">
              {activeElections.map(election => (
                <div className="col-lg-6 mb-4" key={election.id}>
                  <div className="election-card">
                    <div className="election-image" style={{ backgroundImage: `url(${election.image})` }}></div>
                    <div className="election-content">
                      <h3>{election.title}</h3>
                      <p>{election.description}</p>
                      <div className="election-meta">
                        <span><i className="bi bi-calendar"></i> Start: {election.startDate}</span>
                        <br />
                        <br />
                        <span><i className="bi bi-calendar"></i> Ends: {election.endDate}</span>
                      </div>
                      <Link to={`/vote/${election.id}`} className="btn btn-primary">
                        Vote Now <i className="bi bi-arrow-right"></i>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-elections">
              <i className="bi bi-calendar-x"></i>
              <p>No active elections at this time</p>
            </div>
          )}
        </div>
      </section>

      {/* Upcoming Elections */}
      <section className="elections-section bg-light">
        <div className="container">
          <h2 className="section-title">Upcoming Elections</h2>
          {isLoading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : upcomingElections.length > 0 ? (
            <div className="row">
              {upcomingElections.map(election => (
                <div className="col-md-4 mb-4" key={election.id}>
                  <div className="election-card-sm">
                    <div className="election-image-sm" style={{ backgroundImage: `url(${election.image})` }}></div>
                    <div className="election-content-sm">
                      <h4>{election.title}</h4>
                      <p>{election.description}</p>
                      <div className="election-meta">
                        <span><i className="bi bi-calendar"></i> Starts: {election.startDate}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-elections">
              <i className="bi bi-calendar-plus"></i>
              <p>No upcoming elections scheduled</p>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <h2 className="section-title">Why Choose E-Voting?</h2>
          <div className="row">
            <div className="col-md-4 mb-4">
              <div className="feature-card">
                <div className="feature-icon">
                  <i className="bi bi-shield-lock"></i>
                </div>
                <h3>Secure</h3>
                <p>Military-grade encryption ensures your vote is safe and tamper-proof.</p>
              </div>
            </div>
            <div className="col-md-4 mb-4">
              <div className="feature-card">
                <div className="feature-icon">
                  <i className="bi bi-phone"></i>
                </div>
                <h3>Accessible</h3>
                <p>Vote from anywhere, on any device, at any time during the election period.</p>
              </div>
            </div>
            <div className="col-md-4 mb-4">
              <div className="feature-card">
                <div className="feature-icon">
                  <i className="bi bi-graph-up"></i>
                </div>
                <h3>Transparent</h3>
                <p>Real-time results and verifiable audit trails for complete transparency.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to make your voice heard?</h2>
            <p>Register now to participate in upcoming elections</p>
            <Link to="/register" className="btn btn-light btn-lg">
              Get Started <i className="bi bi-arrow-right"></i>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
