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
  const [error, setError] = useState('');

  // Filter states
  const [electionFilter, setElectionFilter] = useState('all');
  
  // Modal states
  const [showVoteForm, setShowVoteForm] = useState(false);
  const [showUserForm, setShowUserForm] = useState(false);
  const [showCandidateForm, setShowCandidateForm] = useState(false);
  
  // Form states for adding/editing
  const [newVote, setNewVote] = useState({
    candidateName: '',
    candidateParty: '',
    electionId: '',
    electionTitle: ''
  });
  
  const [selectedUser, setSelectedUser] = useState({
    _id: '',
    fullname: '',
    email: '',
    password: '',
    hasVoted: false,
    votedCandidate: ''
  });
  
  const [selectedCandidate, setSelectedCandidate] = useState({
    _id: '',
    name: '',
    party: '',
    electionId: '',
    candidateId: '',
    votes: 0,
    percentage: 0,
    image: ''
  });

  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [activeTab]);

  const fetchDashboardData = async () => {
    setError('');
    setIsLoading(true);
    try {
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
          // Fetch candidates separately for ranking
          try {
            const candidatesRes = await axios.get('http://localhost:5000/api/admin/candidates');
            const candidatesData = candidatesRes.data.candidates || candidatesRes.data || [];
            setCandidates(Array.isArray(candidatesData) ? candidatesData : []);
          } catch (candidateError) {
            console.error('Error fetching candidates:', candidateError);
            setCandidates([]);
          }
          break;
        case 'users':
          setUsers(response.data.users || response.data || []);
          break;
        case 'candidates':
          setCandidates(response.data.candidates || response.data || []);
          break;
        case 'votes':
          setVotes(response.data.votes || response.data || []);
          break;
        default:
          break;
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load data: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsLoading(false);
    }
  };

  const refreshData = async () => {
    await fetchDashboardData();
  };

  // Calculate candidate ranking with proper fallbacks
  const getCandidateRanking = () => {
    if (!candidates || candidates.length === 0) return [];
    
    return candidates
      .map(candidate => ({
        id: candidate._id || candidate.id || Math.random(),
        name: candidate.name || 'Unknown Candidate',
        party: candidate.party || 'Independent',
        electionId: candidate.electionId || 'N/A',
        electionTitle: candidate.electionTitle || candidate.electionId || 'Unknown Election',
        votes: candidate.votes || candidate.voteCount || 0,
        percentage: candidate.percentage || 0,
        image: candidate.image || ''
      }))
      .sort((a, b) => b.votes - a.votes)
      .map((candidate, index) => ({
        ...candidate,
        rank: index + 1,
        // Calculate percentage if not provided
        percentage: candidate.percentage > 0 ? candidate.percentage : (candidate.votes / Math.max(stats.totalVotes || 1, 1)) * 100
      }));
  };

  // --- Vote Operations ---
  const handleAddVote = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/admin/add-vote', newVote);
      if (response.data.success) {
        alert('✅ Vote added successfully!');
        setShowVoteForm(false);
        setNewVote({ candidateName: '', candidateParty: '', electionId: '', electionTitle: '' });
        await refreshData();
      }
    } catch (err) {
      console.error('❌ Error adding vote:', err.response?.data || err);
      setError('❌ Error adding vote: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteVote = async (voteId) => {
    if (window.confirm('Are you sure you want to delete this vote?')) {
      setError('');
      setIsLoading(true);
      try {
        const response = await axios.delete(`http://localhost:5000/api/admin/votes/${voteId}`);
        if (response.data.success) {
          alert('✅ Vote deleted successfully!');
          await refreshData();
        } else {
          setError('❌ Failed to delete vote: ' + (response.data.message || 'Unknown error'));
        }
      } catch (err) {
        console.error('❌ Error deleting vote:', err);
        setError('❌ Error deleting vote: ' + (err.response?.data?.message || err.message));
      } finally {
        setIsLoading(false);
      }
    }
  };

  // --- User Operations ---
  const handleEditUser = (user) => {
    setSelectedUser({ 
      _id: user._id,
      fullname: user.fullname || '',
      email: user.email || '',
      password: '',
      hasVoted: user.hasVoted || false,
      votedCandidate: user.votedCandidate || ''
    });
    setIsEditing(true);
    setShowUserForm(true);
  };

  const handleAddUser = () => {
    setSelectedUser({
      _id: '',
      fullname: '',
      email: '',
      password: '',
      hasVoted: false,
      votedCandidate: ''
    });
    setIsEditing(false);
    setShowUserForm(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      let response;
      if (isEditing) {
        const userDataToUpdate = { ...selectedUser };
        if (!userDataToUpdate.password) {
          delete userDataToUpdate.password; 
        }
        response = await axios.put(`http://localhost:5000/api/admin/users/${selectedUser._id}`, userDataToUpdate);
      } else {
        response = await axios.post('http://localhost:5000/api/admin/users', selectedUser);
      }
      
      if (response.data.success) {
        alert(`✅ User ${isEditing ? 'updated' : 'added'} successfully!`);
        setShowUserForm(false);
        await refreshData();
      } else {
        setError('❌ Operation failed: ' + (response.data.message || 'Unknown error'));
      }
    } catch (err) {
      console.error('❌ Error saving user:', err);
      setError('❌ Error saving user: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user? This will also delete their votes.')) {
      setError('');
      setIsLoading(true);
      try {
        const response = await axios.delete(`http://localhost:5000/api/admin/users/${userId}`);
        if (response.data.success) {
          alert('✅ User deleted successfully!');
          await refreshData();
        } else {
          setError('❌ Failed to delete user: ' + (response.data.message || 'Unknown error'));
        }
      } catch (err) {
        console.error('❌ Error deleting user:', err);
        setError('❌ Error deleting user: ' + (err.response?.data?.message || err.message));
      } finally {
        setIsLoading(false);
      }
    }
  };

  // --- Candidate Operations ---
  const handleEditCandidate = (candidate) => {
    setSelectedCandidate({ 
      _id: candidate._id,
      name: candidate.name || '',
      party: candidate.party || '',
      electionId: candidate.electionId || '',
      candidateId: candidate.candidateId || '',
      votes: candidate.votes || 0,
      percentage: candidate.percentage || 0,
      image: candidate.image || ''
    });
    setIsEditing(true);
    setShowCandidateForm(true);
  };

  const handleAddCandidate = () => {
    setSelectedCandidate({
      _id: '',
      name: '',
      party: '',
      electionId: '',
      candidateId: '',
      votes: 0,
      percentage: 0,
      image: ''
    });
    setIsEditing(false);
    setShowCandidateForm(true);
  };

  const handleSaveCandidate = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      let response;
      if (isEditing) {
        response = await axios.put(`http://localhost:5000/api/admin/candidates/${selectedCandidate._id}`, selectedCandidate);
      } else {
        response = await axios.post('http://localhost:5000/api/admin/candidates', selectedCandidate);
      }
      
      if (response.data.success) {
        alert(`✅ Candidate ${isEditing ? 'updated' : 'added'} successfully!`);
        setShowCandidateForm(false);
        await refreshData();
      } else {
        setError('❌ Operation failed: ' + (response.data.message || 'Unknown error'));
      }
    } catch (err) {
      console.error('❌ Error saving candidate:', err);
      setError('❌ Error saving candidate: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteCandidate = async (candidateId) => {
    if (window.confirm('Are you sure you want to delete this candidate? This will also delete all votes for this candidate.')) {
      setError('');
      setIsLoading(true);
      try {
        const response = await axios.delete(`http://localhost:5000/api/admin/candidates/${candidateId}`);
        if (response.data.success) {
          alert('✅ Candidate deleted successfully!');
          await refreshData();
        } else {
          setError('❌ Failed to delete candidate: ' + (response.data.message || 'Unknown error'));
        }
      } catch (err) {
        console.error('❌ Error deleting candidate:', err);
        setError('❌ Error deleting candidate: ' + (err.response?.data?.message || err.message));
      } finally {
        setIsLoading(false);
      }
    }
  };

  // --- Filtering and Options ---
  const filteredVotes = electionFilter === 'all' 
    ? votes 
    : votes.filter(vote => vote.electionId === electionFilter);

  const getElectionOptions = () => {
    const electionMap = new Map();
    votes.forEach(vote => {
      if (vote.electionId && vote.electionTitle) {
        electionMap.set(vote.electionId, vote.electionTitle);
      }
    });
    return Array.from(electionMap).map(([id, title]) => ({ value: id, label: title }));
  };

  const rankedCandidates = getCandidateRanking();

  return (
    <div className="admin-dashboard">
      <header className="dashboard-header">
        <h1>Admin Dashboard - E-Voting System</h1>
        <div className="header-buttons">
          <button onClick={refreshData} className="refresh-btn" disabled={isLoading}>
            {isLoading ? '🔄 Refreshing...' : '🔄 Refresh Data'}
          </button>
          <button onClick={() => { setShowVoteForm(true); setError(''); }} className="add-vote-btn">
            ➕ Add New Vote
          </button>
        </div>
      </header>

      {/* Global Error Display */}
      {error && (
        <div className="error-message">
          <p>{error}</p>
          <button onClick={() => setError('')} className="close-error-btn">×</button>
        </div>
      )}

      {/* Add/Edit Vote Modal */}
      {showVoteForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Add New Vote</h3>
              <button onClick={() => setShowVoteForm(false)} className="close-btn" disabled={isLoading}>×</button>
            </div>
            <form onSubmit={handleAddVote}>
              <div className="form-group">
                <label>Candidate Name:</label>
                <input 
                  type="text" 
                  value={newVote.candidateName}
                  onChange={(e) => setNewVote({...newVote, candidateName: e.target.value})}
                  required 
                  disabled={isLoading}
                />
              </div>
              <div className="form-group">
                <label>Candidate Party:</label>
                <input 
                  type="text" 
                  value={newVote.candidateParty}
                  onChange={(e) => setNewVote({...newVote, candidateParty: e.target.value})}
                  required 
                  disabled={isLoading}
                />
              </div>
              <div className="form-group">
                <label>Election ID:</label>
                <input 
                  type="text" 
                  value={newVote.electionId}
                  onChange={(e) => setNewVote({...newVote, electionId: e.target.value})}
                  required 
                  disabled={isLoading}
                />
              </div>
              <div className="form-group">
                <label>Election Title:</label>
                <input 
                  type="text" 
                  value={newVote.electionTitle}
                  onChange={(e) => setNewVote({...newVote, electionTitle: e.target.value})}
                  required 
                  disabled={isLoading}
                />
              </div>
              <div className="form-actions">
                <button type="button" onClick={() => setShowVoteForm(false)} disabled={isLoading}>
                  Cancel
                </button>
                <button type="submit" disabled={isLoading}>
                  {isLoading ? 'Adding...' : 'Add Vote'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add/Edit User Modal */}
      {showUserForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{isEditing ? 'Edit User' : 'Add New User'}</h3>
              <button onClick={() => setShowUserForm(false)} className="close-btn" disabled={isLoading}>×</button>
            </div>
            <form onSubmit={handleSaveUser}>
              <div className="form-group">
                <label>Full Name:</label>
                <input 
                  type="text" 
                  value={selectedUser.fullname}
                  onChange={(e) => setSelectedUser({...selectedUser, fullname: e.target.value})}
                  required 
                  disabled={isLoading}
                />
              </div>
              <div className="form-group">
                <label>Email:</label>
                <input 
                  type="email" 
                  value={selectedUser.email}
                  onChange={(e) => setSelectedUser({...selectedUser, email: e.target.value})}
                  required 
                  disabled={isLoading}
                />
              </div>
              <div className="form-group">
                <label>Password:</label>
                <input 
                  type="password" 
                  value={selectedUser.password}
                  onChange={(e) => setSelectedUser({...selectedUser, password: e.target.value})}
                  required={!isEditing}
                  disabled={isLoading}
                  placeholder={isEditing ? "Leave blank to keep current password" : ""}
                />
              </div>
              <div className="form-group checkbox">
                <input 
                  type="checkbox" 
                  checked={selectedUser.hasVoted}
                  onChange={(e) => setSelectedUser({...selectedUser, hasVoted: e.target.checked})}
                  disabled={isLoading}
                />
                <label>Has Voted</label>
              </div>
              {selectedUser.hasVoted && (
                <div className="form-group">
                  <label>Voted Candidate:</label>
                  <input 
                    type="text" 
                    value={selectedUser.votedCandidate}
                    onChange={(e) => setSelectedUser({...selectedUser, votedCandidate: e.target.value})}
                    disabled={isLoading}
                  />
                </div>
              )}
              <div className="form-actions">
                <button type="button" onClick={() => setShowUserForm(false)} disabled={isLoading}>
                  Cancel
                </button>
                <button type="submit" disabled={isLoading}>
                  {isLoading ? 'Saving...' : (isEditing ? 'Update User' : 'Add User')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add/Edit Candidate Modal */}
      {showCandidateForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{isEditing ? 'Edit Candidate' : 'Add New Candidate'}</h3>
              <button onClick={() => setShowCandidateForm(false)} className="close-btn" disabled={isLoading}>×</button>
            </div>
            <form onSubmit={handleSaveCandidate}>
              <div className="form-group">
                <label>Candidate Name:</label>
                <input 
                  type="text" 
                  value={selectedCandidate.name}
                  onChange={(e) => setSelectedCandidate({...selectedCandidate, name: e.target.value})}
                  required 
                  disabled={isLoading}
                />
              </div>
              <div className="form-group">
                <label>Party:</label>
                <input 
                  type="text" 
                  value={selectedCandidate.party}
                  onChange={(e) => setSelectedCandidate({...selectedCandidate, party: e.target.value})}
                  required 
                  disabled={isLoading}
                />
              </div>
              <div className="form-group">
                <label>Election ID:</label>
                <input 
                  type="text" 
                  value={selectedCandidate.electionId}
                  onChange={(e) => setSelectedCandidate({...selectedCandidate, electionId: e.target.value})}
                  required 
                  disabled={isLoading}
                />
              </div>
              <div className="form-group">
                <label>Candidate ID:</label>
                <input 
                  type="text" 
                  value={selectedCandidate.candidateId}
                  onChange={(e) => setSelectedCandidate({...selectedCandidate, candidateId: e.target.value})}
                  required 
                  disabled={isLoading}
                />
              </div>
              <div className="form-group">
                <label>Image URL:</label>
                <input 
                  type="text" 
                  value={selectedCandidate.image}
                  onChange={(e) => setSelectedCandidate({...selectedCandidate, image: e.target.value})}
                  disabled={isLoading}
                  placeholder="Optional: URL to candidate image"
                />
              </div>
              <div className="form-actions">
                <button type="button" onClick={() => setShowCandidateForm(false)} disabled={isLoading}>
                  Cancel
                </button>
                <button type="submit" disabled={isLoading}>
                  {isLoading ? 'Saving...' : (isEditing ? 'Update Candidate' : 'Add Candidate')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <nav className="dashboard-nav">
        <button 
          className={activeTab === 'dashboard' ? 'active' : ''} 
          onClick={() => setActiveTab('dashboard')}
          disabled={isLoading}
        >
          📊 Dashboard
        </button>
        <button 
          className={activeTab === 'users' ? 'active' : ''} 
          onClick={() => setActiveTab('users')}
          disabled={isLoading}
        >
          👥 Users ({stats.totalUsers || 0})
        </button>
        <button 
          className={activeTab === 'candidates' ? 'active' : ''} 
          onClick={() => setActiveTab('candidates')}
          disabled={isLoading}
        >
          🎯 Candidates ({stats.totalCandidates || 0})
        </button>
        <button 
          className={activeTab === 'votes' ? 'active' : ''} 
          onClick={() => setActiveTab('votes')}
          disabled={isLoading}
        >
          🗳️ Votes ({stats.totalVotes || 0})
        </button>
      </nav>

      <main className="dashboard-content">
        {isLoading && (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading data...</p>
          </div>
        )}

        {!isLoading && activeTab === 'dashboard' && (
          <div className="dashboard-stats">
            <div className="stats-grid">
              <div className="stat-card total-users">
                <h3>Total Users</h3>
                <p className="stat-number">{stats.totalUsers || 0}</p>
              </div>
              <div className="stat-card voted-users">
                <h3>Voted Users</h3>
                <p className="stat-number">{stats.votedUsers || 0}</p>
                <p className="stat-percentage">{stats.votingPercentage?.toFixed(2) || 0}% voted</p>
              </div>
              <div className="stat-card total-candidates">
                <h3>Total Candidates</h3>
                <p className="stat-number">{stats.totalCandidates || 0}</p>
              </div>
              <div className="stat-card total-votes">
                <h3>Total Votes</h3>
                <p className="stat-number">{stats.totalVotes || 0}</p>
              </div>
            </div>

            <div className="candidates-ranking">
              <h3>🏆 Candidate Ranking</h3>
              <div className="ranking-list">
                {rankedCandidates.length > 0 ? (
                  rankedCandidates.map((candidate) => (
                    <div key={candidate.id} className="candidate-rank">
                      <div className="rank-info">
                        <div className="rank-number">#{candidate.rank}</div>
                        <div className="candidate-details">
                          <div className="candidate-name">{candidate.name}</div>
                          <div className="candidate-party">{candidate.party}</div>
                          <small>Election: {candidate.electionTitle}</small>
                        </div>
                      </div>
                      <div className="vote-info">
                        <span className="vote-count">{candidate.votes} votes</span>
                        <span className="vote-percentage">{candidate.percentage.toFixed(2)}%</span>
                      </div>
                      <div className="vote-bar">
                        <div 
                          className="vote-progress" 
                          style={{ width: `${Math.min(candidate.percentage, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="no-ranking-data">
                    <p>No candidate data available for ranking</p>
                    <p className="hint">Candidates will appear here once votes are cast</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {!isLoading && activeTab === 'users' && (
          <div className="users-table">
            <div className="table-header">
              <h3>👥 Users Management</h3>
              <div className="table-actions">
                <span className="table-count">Total: {users.length} users</span>
                <button onClick={handleAddUser} className="add-btn">
                  ➕ Add User
                </button>
              </div>
            </div>
            {users.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Full Name</th>
                    <th>Email</th>
                    <th>Voting Status</th>
                    <th>Voted Candidate</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id}>
                      <td>{user.fullname || 'N/A'}</td>
                      <td>{user.email || 'N/A'}</td>
                      <td>
                        <span className={`status ${user.hasVoted ? 'voted' : 'not-voted'}`}>
                          {user.hasVoted ? '✅ Voted' : '❌ Not Voted'}
                        </span>
                      </td>
                      <td>{user.votedCandidate || 'N/A'}</td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            onClick={() => handleEditUser(user)} 
                            className="btn-edit"
                            disabled={isLoading}
                          >
                            ✏️ Edit
                          </button>
                          <button 
                            onClick={() => handleDeleteUser(user._id)} 
                            className="btn-delete"
                            disabled={isLoading}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="no-data">No users found</p>
            )}
          </div>
        )}

        {!isLoading && activeTab === 'candidates' && (
          <div className="candidates-table">
            <div className="table-header">
              <h3>🎯 Candidates Management</h3>
              <div className="table-actions">
                <span className="table-count">Total: {candidates.length} candidates</span>
                <button onClick={handleAddCandidate} className="add-btn">
                  ➕ Add Candidate
                </button>
              </div>
            </div>
            {candidates.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Candidate</th>
                    <th>Party</th>
                    <th>Election ID</th>
                    <th>Votes</th>
                    <th>Percentage</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {candidates.map((candidate) => (
                    <tr key={candidate._id}>
                      <td>
                        <div className="candidate-info">
                          {candidate.image && (
                            <img src={candidate.image} alt={candidate.name} className="candidate-img" />
                          )}
                          <span>{candidate.name || 'Unknown'}</span>
                        </div>
                      </td>
                      <td>{candidate.party || 'Independent'}</td>
                      <td>{candidate.electionId || 'N/A'}</td>
                      <td>{candidate.votes || 0}</td>
                      <td>{candidate.percentage?.toFixed(2) || 0}%</td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            onClick={() => handleEditCandidate(candidate)} 
                            className="btn-edit"
                            disabled={isLoading}
                          >
                            ✏️ Edit
                          </button>
                          <button 
                            onClick={() => handleDeleteCandidate(candidate._id)} 
                            className="btn-delete"
                            disabled={isLoading}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="no-data">No candidates found</p>
            )}
          </div>
        )}

        {!isLoading && activeTab === 'votes' && (
          <div className="votes-table">
            <div className="table-header">
              <h3>🗳️ Votes Management</h3>
              <div className="table-actions">
                <div className="filters">
                  <select 
                    value={electionFilter} 
                    onChange={(e) => setElectionFilter(e.target.value)}
                    className="filter-select"
                  >
                    <option value="all">All Elections</option>
                    {getElectionOptions().map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <span className="table-count">Showing: {filteredVotes.length} votes</span>
              </div>
            </div>
            {filteredVotes.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Candidate Name</th>
                    <th>Candidate Party</th>
                    <th>Election ID</th>
                    <th>Election Title</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVotes.map((vote) => (
                    <tr key={vote._id}>
                      <td>{vote.candidateName || 'N/A'}</td>
                      <td>{vote.candidateParty || 'N/A'}</td>
                      <td>{vote.electionId || 'N/A'}</td>
                      <td>{vote.electionTitle || 'N/A'}</td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            onClick={() => handleDeleteVote(vote._id)} 
                            className="btn-delete"
                            disabled={isLoading}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="no-data">No votes found for the selected filter</p>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;