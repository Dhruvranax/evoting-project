import React, { useState, useEffect } from 'react';
import './result.css';

const ResultsPage = () => {
  const [activeTab, setActiveTab] = useState('presidential');
  const [results, setResults] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  // Mock data - in a real application, this would come from an API
  useEffect(() => {
    const mockResults = {
      presidential: [
        { id: 1, name: 'John Smith', party: 'Progress Party', votes: 45000, percentage: 45, color: '#4c6ef5' },
        { id: 2, name: 'Sarah Johnson', party: 'Unity Alliance', votes: 35000, percentage: 35, color: '#fa5252' },
        { id: 3, name: 'Michael Chen', party: 'Future Forward', votes: 15000, percentage: 15, color: '#40c057' },
        { id: 4, name: 'Others', party: 'Various', votes: 5000, percentage: 5, color: '#868e96' }
      ],
      legislative: [
        { id: 1, name: 'Progress Party', votes: 120000, percentage: 42, seats: 210, color: '#4c6ef5' },
        { id: 2, name: 'Unity Alliance', votes: 100000, percentage: 35, seats: 180, color: '#fa5252' },
        { id: 3, name: 'Future Forward', votes: 40000, percentage: 14, seats: 50, color: '#40c057' },
        { id: 4, name: 'Others', votes: 20000, percentage: 7, seats: 10, color: '#868e96' }
      ],
      local: [
        { id: 1, name: 'Progress Party', votes: 25000, percentage: 38, color: '#4c6ef5' },
        { id: 2, name: 'Unity Alliance', votes: 22000, percentage: 33, color: '#fa5252' },
        { id: 3, name: 'Future Forward', votes: 12000, percentage: 18, color: '#40c057' },
        { id: 4, name: 'Others', votes: 8000, percentage: 12, color: '#868e96' }
      ]
    };

    // Simulate API loading delay
    setTimeout(() => {
      setResults(mockResults);
      setIsLoading(false);
    }, 1500);
  }, []);

  const renderResults = () => {
    const currentResults = results[activeTab] || [];
    
    return (
      <div className="results-container">
        <div className="results-header">
          <h2>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Election Results</h2>
          <div className="total-votes">
            Total Votes: {currentResults.reduce((sum, candidate) => sum + candidate.votes, 0).toLocaleString()}
          </div>
        </div>

        <div className="results-content">
          <div className="results-chart">
            {currentResults.map((candidate) => (
              <div key={candidate.id} className="candidate-row">
                <div className="candidate-info">
                  <div className="candidate-color" style={{ backgroundColor: candidate.color }}></div>
                  <div className="candidate-details">
                    <div className="candidate-name">{candidate.name}</div>
                    <div className="candidate-party">{candidate.party}</div>
                  </div>
                </div>
                <div className="candidate-stats">
                  <div className="candidate-votes">{candidate.votes.toLocaleString()} votes</div>
                  <div className="candidate-percentage">{candidate.percentage}%</div>
                  {candidate.seats && <div className="candidate-seats">{candidate.seats} seats</div>}
                </div>
                <div className="vote-bar-container">
                  <div 
                    className="vote-bar" 
                    style={{ 
                      width: `${candidate.percentage}%`,
                      backgroundColor: candidate.color
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>

          <div className="results-visualization">
            <h3>Visual Representation</h3>
            <div className="visualization-container">
              {activeTab === 'presidential' ? (
                <div className="pie-chart">
                  {currentResults.map((candidate, index) => {
                    const rotation = currentResults.slice(0, index).reduce((sum, c) => sum + (c.percentage * 3.6), 0);
                    return (
                      <div 
                        key={candidate.id}
                        className="pie-segment"
                        style={{
                          backgroundColor: candidate.color,
                          transform: `rotate(${rotation}deg)`,
                          clipPath: `inset(0 0 0 50%)`,
                          opacity: 0.8
                        }}
                      ></div>
                    );
                  })}
                  <div className="pie-center">
                    <span>Results</span>
                  </div>
                </div>
              ) : (
                <div className="bar-chart">
                  {currentResults.map((candidate) => (
                    <div key={candidate.id} className="bar-container">
                      <div 
                        className="bar" 
                        style={{ 
                          height: `${candidate.percentage}%`,
                          backgroundColor: candidate.color
                        }}
                      ></div>
                      <div className="bar-label">{candidate.name}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="results-page">
      <header className="results-header-section">
        <h1>E-Voting Results</h1>
        <p>Official election results - updated in real-time</p>
      </header>

      <div className="tabs-container">
        <div className="tabs">
          <button 
            className={activeTab === 'presidential' ? 'tab active' : 'tab'} 
            onClick={() => setActiveTab('presidential')}
          >
            Presidential
          </button>
          <button 
            className={activeTab === 'legislative' ? 'tab active' : 'tab'} 
            onClick={() => setActiveTab('legislative')}
          >
            Legislative
          </button>
          <button 
            className={activeTab === 'local' ? 'tab active' : 'tab'} 
            onClick={() => setActiveTab('local')}
          >
            Local
          </button>
        </div>
      </div>

      <div className="results-body">
        {isLoading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading election results...</p>
          </div>
        ) : (
          renderResults()
        )}
      </div>

      <footer className="results-footer">
        <p>These results are official and finalized. For more details, visit the election commission website.</p>
        <p>© 2023 SecureVote - All rights reserved</p>
      </footer>
    </div>
  );
};

export default ResultsPage;