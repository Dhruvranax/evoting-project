// src/pages/VotingPage.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './vote.css';

function VotingPage() {
  const { electionId } = useParams();
  const navigate = useNavigate();
  const [election, setElection] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState('');
  const [currentUser, setCurrentUser] = useState(null);

  // વર્તમાન લોગઇન કરેલ વપરાશકર્તાની માહિતી મેળવો
  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setCurrentUser(JSON.parse(userData));
    }
  }, []);

  // 🔹 Fetch election and candidates from backend (FIXED)
  useEffect(() => {
    const fetchElectionData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // ✅ API call for election details
        const electionRes = await axios.get(`http://localhost:5000/api/elections/${electionId}`);
        
        if (electionRes.data.success) {
          setElection(electionRes.data.election);
        } else {
          // Fallback election data
          setElection({
            id: electionId,
            title: "Student Union Election 2025",
            description: "Vote for your student union representatives",
            startTime: new Date(),
            endTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
            status: "active"
          });
        }

        // ✅ API call for candidates
        const candidateRes = await axios.get(`http://localhost:5000/api/candidates/${electionId}`);
        
        if (candidateRes.data.success) {
          setCandidates(candidateRes.data.candidates);
        } else {
          // Fallback: try general candidates API
          const fallbackRes = await axios.get('http://localhost:5000/api/admin/candidates');
          if (fallbackRes.data.success) {
            const filteredCandidates = fallbackRes.data.candidates.filter(
              c => c.electionId === electionId
            );
            setCandidates(filteredCandidates);
          } else {
            setError("Failed to load candidates.");
          }
        }
      } catch (err) {
        console.error("Fetch election data error:", err);
        
        // Fallback data if API fails
        setElection({
          id: electionId,
          title: "Student Union Election 2025",
          description: "Vote for your student union representatives",
          startTime: new Date(),
          endTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
          status: "active"
        });
        
        // Try to get candidates from general endpoint
        try {
          const fallbackRes = await axios.get('http://localhost:5000/api/admin/candidates');
          if (fallbackRes.data.success) {
            const filteredCandidates = fallbackRes.data.candidates.filter(
              c => c.electionId === electionId
            );
            setCandidates(filteredCandidates);
          }
        } catch (fallbackErr) {
          setError("Failed to load election data. Please try again later.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchElectionData();
  }, [electionId]);

  // Countdown timer
  useEffect(() => {
    if (!election) return;

    const timer = setInterval(() => {
      const now = new Date();
      const end = new Date(election.endTime);
      const diff = end - now;

      if (diff <= 0) {
        clearInterval(timer);
        setTimeRemaining("Voting has ended");
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeRemaining(`${hours}h ${minutes}m ${seconds}s remaining`);
    }, 1000);

    return () => clearInterval(timer);
  }, [election]);

  const handleVoteSubmit = async (e) => {
    e.preventDefault();

    if (!selectedCandidate) {
      setError("Please select a candidate before submitting your vote.");
      return;
    }

    if (!currentUser) {
      setError("Please login to vote.");
      navigate('/login');
      return;
    }

    // Check if user has already voted
    if (currentUser.hasVoted) {
      setError("You have already voted in this election.");
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const voteData = {
        userId: currentUser.id,
        candidateId: selectedCandidate.candidateId,
        candidateName: selectedCandidate.name,
        candidateParty: selectedCandidate.party,
        electionId: electionId,
        electionTitle: election.title
      };

      console.log("Submitting vote:", voteData);

      const response = await axios.post('http://localhost:5000/api/vote/submit', voteData);

      if (response.data.success) {
        setIsSubmitted(true);
        setError(null);

        // Update user voting status in local storage
        const updatedUser = { 
          ...currentUser, 
          hasVoted: true,
          votedCandidate: selectedCandidate.name
        };
        setCurrentUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));

        setTimeout(() => {
          navigate('/results');
        }, 3000);
      } else {
        setError(response.data.message || "Failed to submit vote.");
      }
    } catch (err) {
      console.error("Vote submission error:", err);
      
      if (err.response && err.response.status === 400) {
        setError("You have already voted in this election.");
        
        // Update local user data
        const updatedUser = { ...currentUser, hasVoted: true };
        setCurrentUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
      } else {
        setError(err.response?.data?.message || "Failed to submit vote. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Refresh candidates data
  const refreshCandidates = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`http://localhost:5000/api/candidates/${electionId}`);
      if (response.data.success) {
        setCandidates(response.data.candidates);
        setError(null);
      }
    } catch (err) {
      console.error("Error refreshing candidates:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // UI Loading State
  if (isLoading && !election) {
    return (
      <div className="voting-loading">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p>Loading election data...</p>
      </div>
    );
  }

  if (error && !isLoading && candidates.length === 0) {
    return (
      <div className="voting-error">
        <div className="alert alert-danger">
          <i className="bi bi-exclamation-triangle-fill"></i> {error}
        </div>
        <button className="btn btn-primary" onClick={refreshCandidates}>
          Try Again
        </button>
        <button className="btn btn-secondary ms-2" onClick={() => navigate('/')}>
          Go Home
        </button>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="voting-success">
        <div className="success-card">
          <div className="success-icon">
            <i className="bi bi-check-circle-fill"></i>
          </div>
          <h3>Vote Submitted Successfully!</h3>
          <p>Thank you for participating in the {election?.title}.</p>
          <p>You voted for: <strong>{selectedCandidate?.name}</strong></p>
          <div className="redirect-message">
            <p>You will be redirected to results shortly...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="voting-page">
      <div className="voting-container">
        <div className="voting-header">
          <h1>{election?.title}</h1>
          <p className="election-description">{election?.description}</p>
          <div className="voting-timer">
            <i className="bi bi-clock"></i> {timeRemaining}
          </div>
          
          <div className="header-actions">
            <button className="btn btn-sm btn-outline-secondary" onClick={refreshCandidates}>
              <i className="bi bi-arrow-clockwise"></i> Refresh
            </button>
          </div>

          {currentUser && (
            <div className="user-info">
              <small>Logged in as: {currentUser.fullname} ({currentUser.email})</small>
              {currentUser.hasVoted && (
                <div className="alert alert-warning mt-2">
                  <i className="bi bi-exclamation-triangle"></i> You have already voted in this election.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Candidates list */}
        {currentUser?.hasVoted ? (
          <div className="already-voted">
            <div className="alert alert-info">
              <h4>You have already voted!</h4>
              <p>You cannot vote again in this election.</p>
              <p>You voted for: <strong>{currentUser.votedCandidate || 'Unknown Candidate'}</strong></p>
              <button className="btn btn-primary me-2" onClick={() => navigate('/results')}>
                View Results
              </button>
              <button className="btn btn-secondary" onClick={() => navigate('/')}>
                Go Home
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="candidates-list">
              <h2>Candidates ({candidates.length})</h2>
              
              {candidates.length === 0 ? (
                <div className="alert alert-info">
                  <i className="bi bi-info-circle"></i> No candidates found for this election.
                </div>
              ) : (
                <div className="row">
                  {candidates.map(candidate => (
                    <div className="col-md-4 mb-4" key={candidate._id || candidate.candidateId}>
                      <div
                        className={`candidate-card ${selectedCandidate?.candidateId === candidate.candidateId ? 'selected' : ''}`}
                        onClick={() => !currentUser?.hasVoted && setSelectedCandidate(candidate)}
                      >
                        <div className="candidate-image">
                          <img 
                            src={candidate.image || "https://via.placeholder.com/150?text=No+Image"} 
                            alt={candidate.name}
                            onError={(e) => {
                              e.target.src = "https://via.placeholder.com/150?text=No+Image";
                            }}
                          />
                        </div>
                        <div className="candidate-info">
                          <h3>{candidate.name}</h3>
                          <p className="party">{candidate.party}</p>
                          <p className="votes">Votes: {candidate.votes || 0}</p>
                        </div>
                        <div className="selection-indicator">
                          {selectedCandidate?.candidateId === candidate.candidateId ? (
                            <i className="bi bi-check-circle-fill text-success"></i>
                          ) : (
                            <i className="bi bi-circle"></i>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {selectedCandidate && (
              <div className="vote-confirmation">
                <h3>Your Selection</h3>
                <div className="selected-candidate">
                  <img 
                    src={selectedCandidate.image || "https://via.placeholder.com/150?text=No+Image"} 
                    alt={selectedCandidate.name}
                    onError={(e) => {
                      e.target.src = "https://via.placeholder.com/150?text=No+Image";
                    }}
                  />
                  <div>
                    <h4>{selectedCandidate.name}</h4>
                    <p>{selectedCandidate.party}</p>
                    <small>Current Votes: {selectedCandidate.votes || 0}</small>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="alert alert-danger">
                <i className="bi bi-exclamation-triangle-fill"></i> {error}
              </div>
            )}

            <div className="vote-submit">
              {!currentUser ? (
                <div className="alert alert-warning">
                  <p>Please login to vote.</p>
                  <button className="btn btn-primary" onClick={() => navigate('/login')}>
                    Login Now
                  </button>
                </div>
              ) : (
                <button
                  type="submit"
                  className="btn btn-primary btn-vote"
                  onClick={handleVoteSubmit}
                  disabled={isLoading || !selectedCandidate || currentUser.hasVoted}
                >
                  {isLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Submitting Vote...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-envelope-paper-fill me-2"></i> 
                      Submit Vote
                    </>
                  )}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default VotingPage;