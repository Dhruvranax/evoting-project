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

  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      const enhancedUser = {
        ...userData,
        profileCompletion: Math.floor(Math.random() * 30) + 70,
        joinYear: "2025",
        votesCast: Math.floor(Math.random() * 20) + 5
      };
      setUser(enhancedUser);
    }

    const fetchData = async () => {
      setIsLoading(true);

      try {
        await new Promise(resolve => setTimeout(resolve, 1000));

        const mockActive = [
          {
            id: 1,
            title: "Student Union Election 2025",
            description: "Vote for your student representatives and make your voice heard in campus decisions",
            startDate: "2025-10-15",
            endDate: "2025-10-22",
            image: "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=500&q=80",
            candidates: 8,
            voters: 1250
          },
          {
            id: 2,
            title: "Faculty Board Election",
            description: "Select your faculty representatives for academic year 2025-2026",
            startDate: "2025-10-10",
            endDate: "2025-10-17",
            image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=500&q=80",
            candidates: 5,
            voters: 890
          }
        ];

        const mockUpcoming = [
          {
            id: 3,
            title: "Alumni Association Election",
            description: "Vote for alumni leadership positions and stay connected with your alma mater",
            startDate: "2025-11-05",
            image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=500&q=80",
            daysUntil: 15
          },
          {
            id: 4,
            title: "Department Committee Election",
            description: "Elect representatives for various departmental committees",
            startDate: "2025-11-20",
            image: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=500&q=80",
            daysUntil: 30
          }
        ];

        setActiveElections(mockActive);
        setUpcomingElections(mockUpcoming);
        setStats({
          totalVotes: 12453,
          activeElections: mockActive.length,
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

  const getUserInitials = (name) => {
    if (!name) return "GU";
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getAvatarColor = (name) => {
    const defaultName = "Guest User";
    const userName = name || defaultName;
    
    const colors = [
      '#667eea', '#764ba2', '#f093fb', '#f5576c', 
      '#4facfe', '#00f2fe', '#43e97b', '#38f9d7'
    ];
    const index = userName.length % colors.length;
    return colors[index];
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    setShowDropdown(false);
    window.location.href = '/';
  };

  const toggleDropdown = (e) => {
    e.stopPropagation();
    setShowDropdown(!showDropdown);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.profile-dropdown')) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  return (
    <div className="home-page">
      {/* Fixed Navbar with proper dropdown alignment */}
      <header className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm fixed-top">
        <div className="container">
          <Link to="/" className="navbar-brand fw-bold fs-3">
            <i className="bi bi-check-circle-fill me-2 text-primary"></i>
            <span className="brand-text">E-Vote</span>
          </Link>
          
          {/* Navbar Navigation Items */}
          <div className="navbar-nav ms-auto d-none d-lg-flex">
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/votes" className="nav-link">Elections</Link>
            <Link to="/about" className="nav-link">About</Link>
            <Link to="/contact" className="nav-link">Contact</Link>
          </div>
          
          {/* Profile Dropdown - Fixed Alignment */}
          <div className="profile-dropdown ms-3">
            <div className="dropdown">
              <button 
                className="btn profile-btn d-flex align-items-center"
                onClick={toggleDropdown}
              >
                <div className="profile-avatar me-2">
                  {user ? (
                    <>
                      <div 
                        className="avatar-circle"
                        style={{ backgroundColor: getAvatarColor(user.name) }}
                      >
                        {user.avatar ? (
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className="avatar-image"
                          />
                        ) : (
                          <span className="avatar-initials">
                            {getUserInitials(user.name)}
                          </span>
                        )}
                      </div>
                      <div className="online-indicator"></div>
                    </>
                  ) : (
                    <div className="avatar-circle guest-avatar">
                      <i className="bi bi-person"></i>
                    </div>
                  )}
                </div>
                <span className="profile-name d-none d-md-inline">
                  {user ? user.name : "Guest"}
                </span>
                <i className={`bi bi-chevron-down dropdown-arrow ${showDropdown ? 'rotate' : ''}`}></i>
              </button>
              
              <div className={`dropdown-menu dropdown-menu-end profile-dropdown-menu ${showDropdown ? 'show' : ''}`}>
                {user ? (
                  <>
                    <div className="dropdown-header">
                      <div className="d-flex align-items-center">
                        <div className="avatar-circle me-3" style={{ backgroundColor: getAvatarColor(user.name) }}>
                          {user.avatar ? (
                            <img src={user.avatar} alt={user.name} className="avatar-image" />
                          ) : (
                            <span className="avatar-initials">{getUserInitials(user.name)}</span>
                          )}
                        </div>
                        <div className="user-info">
                          <strong className="d-block">{user.name}</strong>
                          <small className="text-muted">{user.email}</small>
                          <div className="profile-stats mt-2">
                            <span className="stat-badge">
                              <i className="bi bi-check-circle"></i> {user.votesCast} votes
                            </span>
                            <span className="stat-badge">
                              <i className="bi bi-calendar"></i> Member since {user.joinYear}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="profile-completion mt-3">
                        <div className="d-flex justify-content-between">
                          <small>Profile Completion</small>
                          <small>{user.profileCompletion}%</small>
                        </div>
                        <div className="progress">
                          <div 
                            className="progress-bar" 
                            style={{ width: `${user.profileCompletion}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                    <div className="dropdown-divider"></div>
                    <Link to="/profile" className="dropdown-item" onClick={() => setShowDropdown(false)}>
                      <i className="bi bi-person me-2"></i>
                      My Profile
                    </Link>
                    <Link to="/elections" className="dropdown-item" onClick={() => setShowDropdown(false)}>
                      <i className="bi bi-list-ul me-2"></i>
                      My Elections
                    </Link>
                    <Link to="/settings" className="dropdown-item" onClick={() => setShowDropdown(false)}>
                      <i className="bi bi-gear me-2"></i>
                      Settings
                    </Link>
                    <div className="dropdown-divider"></div>
                    <button 
                      className="dropdown-item text-danger"
                      onClick={handleLogout}
                    >
                      <i className="bi bi-box-arrow-right me-2"></i>
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <div className="dropdown-header">
                      <h6>Welcome to E-Vote</h6>
                      <small className="text-muted">Sign in to access all features</small>
                    </div>
                    <div className="dropdown-divider"></div>
                    <Link to="/login" className="dropdown-item" onClick={() => setShowDropdown(false)}>
                      <i className="bi bi-box-arrow-in-right me-2"></i>
                      Login
                    </Link>
                    <Link to="/register" className="dropdown-item" onClick={() => setShowDropdown(false)}>
                      <i className="bi bi-person-plus me-2"></i>
                      Register
                    </Link>
                    <div className="dropdown-divider"></div>
                    <Link to="/AdminRegister" className="dropdown-item" onClick={() => setShowDropdown(false)}>
                      <i className="bi bi-shield-lock me-2"></i>
                      Admin Login
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-background">
          <div className="hero-shape shape-1"></div>
          <div className="hero-shape shape-2"></div>
          <div className="hero-shape shape-3"></div>
        </div>
        <div className="container">
          <div className="hero-content text-center">
            <h1 className="hero-title">Your Voice Matters</h1>
            <p className="hero-subtitle">Secure, accessible, and transparent online voting for your community</p>
            <div className="hero-buttons">
              {user ? (
                <Link to="/elections" className="btn btn-primary btn-lg hero-btn">
                  <i className="bi bi-speedometer2 me-2"></i>
                  Go to Dashboard
                </Link>
              ) : (
                <div className="btn-group-hero">
                  <Link to="/login" className="btn btn-primary btn-lg hero-btn">
                    <i className="bi bi-box-arrow-in-right me-2"></i>
                    Login to Vote
                  </Link>
                  <Link to="/register" className="btn btn-outline-light btn-lg hero-btn">
                    <i className="bi bi-person-plus me-2"></i>
                    Register Now
                  </Link>
                  <Link to="/AdminRegister" className="btn btn-warning btn-lg hero-btn">
                    <i className="bi bi-shield-lock me-2"></i>
                    Admin Login
                  </Link>
                </div>
              )}
            </div>
            <div className="hero-stats">
              <div className="stat-item">
                <i className="bi bi-people"></i>
                <span>{stats.registeredVoters.toLocaleString()}+ Registered</span>
              </div>
              <div className="stat-item">
                <i className="bi bi-check-circle"></i>
                <span>{stats.totalVotes.toLocaleString()}+ Votes Cast</span>
              </div>
              <div className="stat-item">
                <i className="bi bi-shield-check"></i>
                <span>100% Secure</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="stats-section">
        <div className="container">
          <div className="row">
            <div className="col-md-4">
              <div className="stat-card">
                <div className="stat-icon-wrapper">
                  <i className="bi bi-people-fill"></i>
                </div>
                <h3 className="stat-number">{stats.registeredVoters.toLocaleString()}</h3>
                <p className="stat-label">Registered Voters</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="stat-card">
                <div className="stat-icon-wrapper">
                  <i className="bi bi-check-circle-fill"></i>
                </div>
                <h3 className="stat-number">{stats.totalVotes.toLocaleString()}</h3>
                <p className="stat-label">Total Votes Cast</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="stat-card">
                <div className="stat-icon-wrapper">
                  <i className="bi bi-calendar-event-fill"></i>
                </div>
                <h3 className="stat-number">{stats.activeElections}</h3>
                <p className="stat-label">Active Elections</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Active Elections */}
      <section className="elections-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Active Elections</h2>
            <p className="section-subtitle">Participate in ongoing elections and make your voice heard</p>
          </div>
          
          {isLoading ? (
            <div className="loading-section">
              <div className="spinner"></div>
              <p>Loading elections...</p>
            </div>
          ) : activeElections.length > 0 ? (
            <div className="election-grid">
              {activeElections.map(election => (
                <div className="election-card" key={election.id}>
                  <div className="election-badge">Live</div>
                  <div className="election-image" style={{ backgroundImage: `url(${election.image})` }}>
                    <div className="election-overlay"></div>
                  </div>
                  <div className="election-content">
                    <h3 className="election-title">{election.title}</h3>
                    <p className="election-description">{election.description}</p>
                    <div className="election-meta">
                      <div className="meta-item">
                        <i className="bi bi-calendar"></i>
                        <span>Ends: {election.endDate}</span>
                      </div>
                      <div className="meta-item">
                        <i className="bi bi-people"></i>
                        <span>{election.candidates} Candidates</span>
                      </div>
                    </div>
                    <div className="election-progress">
                      <div className="progress">
                        <div className="progress-bar" style={{ width: '65%' }}></div>
                      </div>
                      <span>65% voted</span>
                    </div>
                    <Link 
                      to={user ? `/vote/${election.id}` : "/login"} 
                      className="btn btn-primary election-btn"
                    >
                      {user ? "Vote Now" : "Login to Vote"} 
                      <i className="bi bi-arrow-right"></i>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-elections">
              <i className="bi bi-calendar-x"></i>
              <h3>No Active Elections</h3>
              <p>There are no elections running at the moment. Check back later!</p>
            </div>
          )}
        </div>
      </section>

      {/* Upcoming Elections */}
      <section className="upcoming-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Upcoming Elections</h2>
            <p className="section-subtitle">Get ready for these upcoming voting events</p>
          </div>
          
          {isLoading ? (
            <div className="loading-section">
              <div className="spinner"></div>
              <p>Loading upcoming elections...</p>
            </div>
          ) : upcomingElections.length > 0 ? (
            <div className="upcoming-grid">
              {upcomingElections.map(election => (
                <div className="upcoming-card" key={election.id}>
                  <div className="upcoming-image" style={{ backgroundImage: `url(${election.image})` }}></div>
                  <div className="upcoming-content">
                    <h4 className="upcoming-title">{election.title}</h4>
                    <p className="upcoming-description">{election.description}</p>
                    <div className="upcoming-meta">
                      <i className="bi bi-clock"></i>
                      <span>Starts in {election.daysUntil} days</span>
                    </div>
                    <button className="btn btn-outline-primary upcoming-btn" disabled>
                      <i className="bi bi-bell"></i>
                      Notify Me
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-elections">
              <i className="bi bi-calendar-plus"></i>
              <h3>No Upcoming Elections</h3>
              <p>No elections are scheduled at the moment.</p>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Why Choose E-Voting?</h2>
            <p className="section-subtitle">Experience the future of democratic voting</p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <i className="bi bi-shield-lock"></i>
              </div>
              <h3>Bank-Level Security</h3>
              <p>Military-grade encryption and blockchain technology ensure your vote is completely secure and tamper-proof.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <i className="bi bi-phone"></i>
              </div>
              <h3>Vote Anywhere</h3>
              <p>Access elections from any device, anywhere in the world. Your vote is just a click away.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <i className="bi bi-graph-up"></i>
              </div>
              <h3>Real-Time Results</h3>
              <p>Watch live results as they come in with our transparent, real-time counting system.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Make Your Voice Heard?</h2>
            <p>Join thousands of voters who trust our platform for secure and accessible voting</p>
            <div className="cta-buttons">
              <Link to={user ? "/elections" : "/register"} className="btn btn-light btn-lg">
                {user ? "Go to Dashboard" : "Get Started Free"} 
                <i className="bi bi-arrow-right"></i>
              </Link>
              <Link to="/about" className="btn btn-outline-light btn-lg">
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-brand">
              <i className="bi bi-check-circle-fill"></i>
              <span>E-Vote</span>
            </div>
            <p>Secure online voting for modern communities</p>
            <div className="footer-links">
              <Link to="/about">About</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/Privacy">Privacy</Link>
              <Link to="/terms">Terms</Link>
            </div>
            <div className="footer-copyright">
              &copy; 2025 E-Vote. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default HomePage;