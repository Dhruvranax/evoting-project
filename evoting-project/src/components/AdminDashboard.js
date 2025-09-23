// src/components/AdminDashboard.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [votes, setVotes] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isLoading, setIsLoading] = useState(true);
  const [electionFilter, setElectionFilter] = useState('all');
  
  // New vote state without voter info
  const [showVoteForm, setShowVoteForm] = useState(false);
  const [newVote, setNewVote] = useState({
    candidateName: '',
    candidateParty: '',
    electionId: '',
    electionTitle: ''
  });

  useEffect(() => {
    fetchDashboardData();
  }, [activeTab]);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const endpoints = {
        dashboard: 'http://localhost:5000/api/admin/statistics',
        users: 'http://localhost:5000/api/admin/users',
        candidates: 'http://localhost:5000/api/admin/candidates',
        votes: 'http://localhost:5000/api/admin/votes'
      };
      const response = await axios.get(endpoints[activeTab]);

      switch (activeTab) {
        case 'dashboard':
          setStats(response.data);
          const candidatesRes = await axios.get('http://localhost:5000/api/admin/candidates');
          setCandidates(candidatesRes.data.candidates);
          break;
        case 'users':
          setUsers(response.data.users);
          break;
        case 'candidates':
          setCandidates(response.data.candidates);
          break;
        case 'votes':
          setVotes(response.data.votes);
          break;
        default:
          break;
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshData = async () => {
    await fetchDashboardData();
  };

  const handleAddVote = async (e) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      console.log("📤 Sending new vote data:", newVote);
      const response = await axios.post('http://localhost:5000/api/admin/add-vote', newVote);
      if (response.data.success) {
        alert('✅ Vote added successfully!');
        setShowVoteForm(false);
        setNewVote({
          candidateName: '',
          candidateParty: '',
          electionId: '',
          electionTitle: ''
        });
        await refreshData();
      }
    } catch (error) {
      console.error('❌ Error adding vote:', error.response?.data || error);
      alert('❌ Error adding vote: ' + (error.response?.data?.message || error.message));
    } finally {
      setIsLoading(false);
    }
  };

  const filteredVotes = electionFilter === 'all' 
    ? votes 
    : votes.filter(vote => vote.electionId === electionFilter);

  const getElectionOptions = () => {
    const electionIds = [...new Set(votes.map(vote => vote.electionId))];
    return electionIds.map(id => ({ value: id, label: `Election ${id}` }));
  };

  return (
    <div className="admin-dashboard">
      <header className="dashboard-header">
        <h1>Admin Dashboard - E-Voting System</h1>
        <div className="header-buttons">
          <button onClick={refreshData} className="refresh-btn">🔄 Refresh Data</button>
          <button onClick={() => setShowVoteForm(true)} className="add-vote-btn">➕ Add New Vote</button>
        </div>
      </header>

      {/* Add Vote Modal */}
      {showVoteForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Add New Vote</h3>
              <button onClick={() => setShowVoteForm(false)} className="close-btn">×</button>
            </div>
            <form onSubmit={handleAddVote}>
              <div className="form-group">
                <label>Candidate Name:</label>
                <input 
                  type="text" 
                  value={newVote.candidateName}
                  onChange={(e) => setNewVote({...newVote, candidateName: e.target.value})}
                  required 
                />
              </div>
              <div className="form-group">
                <label>Candidate Party:</label>
                <input 
                  type="text" 
                  value={newVote.candidateParty}
                  onChange={(e) => setNewVote({...newVote, candidateParty: e.target.value})}
                  required 
                />
              </div>
              <div className="form-group">
                <label>Election ID:</label>
                <input 
                  type="text" 
                  value={newVote.electionId}
                  onChange={(e) => setNewVote({...newVote, electionId: e.target.value})}
                  required 
                />
              </div>
              <div className="form-group">
                <label>Election Title:</label>
                <input 
                  type="text" 
                  value={newVote.electionTitle}
                  onChange={(e) => setNewVote({...newVote, electionTitle: e.target.value})}
                  required 
                />
              </div>
              <div className="form-actions">
                <button type="button" onClick={() => setShowVoteForm(false)}>Cancel</button>
                <button type="submit" disabled={isLoading}>{isLoading ? 'Adding...' : 'Add Vote'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <nav className="dashboard-nav">
        <button className={activeTab === 'dashboard' ? 'active' : ''} onClick={() => setActiveTab('dashboard')}>📊 Dashboard</button>
        <button className={activeTab === 'users' ? 'active' : ''} onClick={() => setActiveTab('users')}>👥 Users ({stats.totalUsers || 0})</button>
        <button className={activeTab === 'candidates' ? 'active' : ''} onClick={() => setActiveTab('candidates')}>🎯 Candidates ({stats.totalCandidates || 0})</button>
        <button className={activeTab === 'votes' ? 'active' : ''} onClick={() => setActiveTab('votes')}>🗳️ Votes ({stats.totalVotes || 0})</button>
      </nav>

      <main className="dashboard-content">
        {isLoading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading data...</p>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <div className="dashboard-stats">
                <div className="stats-grid">
                  <div className="stat-card total-users">
                    <h3>Total Users</h3>
                    <p className="stat-number">{stats.totalUsers}</p>
                  </div>
                  <div className="stat-card voted-users">
                    <h3>Voted Users</h3>
                    <p className="stat-number">{stats.votedUsers}</p>
                    <p className="stat-percentage">{stats.votingPercentage}% voted</p>
                  </div>
                  <div className="stat-card total-candidates">
                    <h3>Total Candidates</h3>
                    <p className="stat-number">{stats.totalCandidates}</p>
                  </div>
                  <div className="stat-card total-votes">
                    <h3>Total Votes</h3>
                    <p className="stat-number">{stats.totalVotes}</p>
                  </div>
                </div>
                
                <div className="candidates-ranking">
                  <h3>🏆 Vote Ranking</h3>
                  <div className="ranking-list">
                    {candidates.map((candidate, index) => (
                      <div key={candidate._id} className="candidate-rank">
                        <div className="rank-info">
                          <span className="rank-number">#{index + 1}</span>
                          <div className="candidate-details">
                            <span className="candidate-name">{candidate.name}</span>
                            <span className="candidate-party">{candidate.party}</span>
                            <small>Election: {candidate.electionId}</small>
                          </div>
                        </div>
                        <div className="vote-info">
                          <span className="vote-count">{candidate.votes} votes</span>
                          <span className="vote-percentage">{candidate.percentage}%</span>
                        </div>
                        <div className="vote-bar">
                          <div className="vote-progress" style={{ width: `${candidate.percentage}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'users' && (
              <div className="users-table">
                <div className="table-header">
                  <h3>👥 Registered Users</h3>
                  <span className="table-count">Total: {users.length} users</span>
                </div>
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Voting Status</th>
                      <th>Voted Candidate</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(user => (
                      <tr key={user._id}>
                        <td>{user.fullname}</td>
                        <td>{user.email}</td>
                        <td><span className={`status ${user.hasVoted ? 'voted' : 'not-voted'}`}>{user.hasVoted ? '✅ Voted' : '❌ Not Voted'}</span></td>
                        <td>{user.votedCandidate || 'N/A'}</td>
                        <td><button className="btn-view">View Details</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'candidates' && (
              <div className="candidates-table">
                <div className="table-header">
                  <h3>🎯 Candidates</h3>
                  <span className="table-count">Total: {candidates.length} candidates</span>
                </div>
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Party</th>
                      <th>Election ID</th>
                      <th>Votes</th>
                      <th>Percentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {candidates.map(candidate => (
                      <tr key={candidate._id}>
                        <td>
                          <div className="candidate-info">
                            {candidate.image && <img src={candidate.image} alt={candidate.name} className="candidate-img" />}
                            {candidate.name}
                          </div>
                        </td>
                        <td>{candidate.party}</td>
                        <td>{candidate.electionId}</td>
                        <td>{candidate.votes}</td>
                        <td>{candidate.percentage}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'votes' && (
              <div className="votes-table">
                <div className="table-header">
                  <h3>🗳️ Voting History</h3>
                  <div className="filters">
                    <select value={electionFilter} onChange={(e) => setElectionFilter(e.target.value)} className="filter-select">
                      <option value="all">All Elections</option>
                      {getElectionOptions().map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                    <span className="table-count">Showing: {filteredVotes.length} votes</span>
                  </div>
                </div>
                <table>
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Party</th>
                      <th>Election</th>
                      <th>Voted At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredVotes.map(vote => (
                      <tr key={vote._id}>
                        <td>{vote.candidateName}</td>
                        <td>{vote.candidateParty}</td>
                        <td>{vote.electionTitle}</td>
                        <td>{new Date(vote.votedAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;