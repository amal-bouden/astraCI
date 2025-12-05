import React, { useState, useEffect } from 'react';
import ChatPanel from './components/ChatPanel';

export default function App() {
  const [commits, setCommits] = useState([]);
  const [ci, setCi] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCommit, setSelectedCommit] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const [commitsResponse, ciResponse] = await Promise.all([
          fetch('http://localhost:4000/api/commits'),
          fetch('http://localhost:4000/api/ci')
        ]);

        if (!commitsResponse.ok || !ciResponse.ok) {
          throw new Error('Failed to fetch data from server');
        }

        const commitsData = await commitsResponse.json();
        const ciData = await ciResponse.json();

        setCommits(commitsData);
        setCi(ciData);
        
        // Select the first commit by default
        if (commitsData.length > 0) {
          setSelectedCommit(commitsData[0]);
        }
      } catch (err) {
        setError(err.message);
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'success': return '#10b981';
      case 'failed': return '#ef4444';
      case 'running': return '#3b82f6';
      default: return '#6b7280';
    }
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontFamily: 'Inter, Arial, sans-serif',
        backgroundColor: '#f8fafc'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ 
            width: '50px', 
            height: '50px', 
            border: '4px solid #e5e7eb',
            borderTop: '4px solid #3b82f6',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px'
          }}></div>
          <p style={{ color: '#4b5563' }}>Loading AstraCI Dashboard...</p>
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        padding: '40px', 
        textAlign: 'center',
        fontFamily: 'Inter, Arial, sans-serif',
        backgroundColor: '#fef2f2',
        color: '#dc2626',
        height: '100vh'
      }}>
        <h2 style={{ marginBottom: '16px' }}>Error Loading Dashboard</h2>
        <p style={{ marginBottom: '24px' }}>{error}</p>
        <p style={{ fontSize: '14px', color: '#6b7280' }}>
          Make sure the backend server is running on http://localhost:4000
        </p>
        <button
          onClick={() => window.location.reload()}
          style={{
            padding: '10px 20px',
            marginTop: '20px',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div style={{ 
      display: 'flex', 
      height: '100vh', 
      fontFamily: 'Inter, Arial, sans-serif',
      backgroundColor: '#f8fafc'
    }}>
      {/* Left sidebar - Commits */}
      <aside style={{ 
        width: '320px', 
        backgroundColor: 'white',
        borderRight: '1px solid #e5e7eb',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <div style={{ 
          padding: '24px', 
          borderBottom: '1px solid #e5e7eb',
          backgroundColor: '#f9fafb'
        }}>
          <h2 style={{ 
            margin: 0, 
            fontSize: '18px', 
            fontWeight: '600',
            color: '#111827'
          }}>
            Repository Commits
          </h2>
          <p style={{ 
            margin: '8px 0 0', 
            fontSize: '14px', 
            color: '#6b7280'
          }}>
            {commits.length} commits
          </p>
        </div>
        
        <div style={{ flex: 1, overflow: 'auto' }}>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {commits.map(commit => (
              <li
                key={commit.id}
                onClick={() => setSelectedCommit(commit)}
                style={{
                  padding: '16px 24px',
                  borderBottom: '1px solid #e5e7eb',
                  cursor: 'pointer',
                  backgroundColor: selectedCommit?.id === commit.id ? '#f3f4f6' : 'white',
                  transition: 'background-color 0.2s',
                  ':hover': {
                    backgroundColor: '#f9fafb'
                  }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: commit.vulnerable ? '#ef4444' : '#10b981',
                    marginTop: '6px',
                    flexShrink: 0
                  }} />
                  <div style={{ flex: 1 }}>
                    <strong style={{ 
                      display: 'block', 
                      fontSize: '14px',
                      color: '#111827',
                      marginBottom: '4px'
                    }}>
                      {commit.message.split('\n')[0]}
                    </strong>
                    <small style={{ 
                      display: 'block', 
                      fontSize: '12px', 
                      color: '#6b7280',
                      marginBottom: '4px'
                    }}>
                      by {commit.author} • {commit.date}
                    </small>
                    <div style={{ 
                      fontSize: '12px', 
                      color: commit.vulnerable ? '#dc2626' : '#059669',
                      backgroundColor: commit.vulnerable ? '#fef2f2' : '#f0fdf4',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      display: 'inline-block'
                    }}>
                      {commit.vulnerable ? 'Vulnerable' : 'Secure'}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ 
        flex: 1, 
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        {/* CI Pipeline Section */}
        <div style={{ 
          padding: '24px', 
          borderBottom: '1px solid #e5e7eb',
          backgroundColor: 'white',
          overflow: 'auto'
        }}>
          <h2 style={{ 
            margin: '0 0 20px', 
            fontSize: '18px', 
            fontWeight: '600',
            color: '#111827'
          }}>
            CI Pipeline Status
          </h2>
          
          {ci && ci.stages && ci.stages.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {ci.stages.map(stage => (
                <div 
                  key={stage.name}
                  style={{
                    padding: '16px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    backgroundColor: '#f9fafb'
                  }}
                >
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '12px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: getStatusColor(stage.status)
                      }} />
                      <strong style={{ fontSize: '14px', color: '#111827' }}>
                        {stage.name}
                      </strong>
                    </div>
                    <span style={{
                      fontSize: '12px',
                      fontWeight: '500',
                      color: getStatusColor(stage.status),
                      padding: '4px 12px',
                      borderRadius: '12px',
                      backgroundColor: `${getStatusColor(stage.status)}15`
                    }}>
                      {stage.status}
                    </span>
                  </div>
                  <pre style={{
                    whiteSpace: 'pre-wrap',
                    fontFamily: 'Monaco, Menlo, Consolas, monospace',
                    fontSize: '12px',
                    color: '#374151',
                    backgroundColor: 'white',
                    padding: '12px',
                    borderRadius: '4px',
                    margin: 0,
                    border: '1px solid #e5e7eb',
                    maxHeight: '150px',
                    overflow: 'auto'
                  }}>
                    {stage.logs}
                  </pre>
                  {stage.duration && (
                    <div style={{
                      fontSize: '12px',
                      color: '#6b7280',
                      textAlign: 'right',
                      marginTop: '8px'
                    }}>
                      Duration: {stage.duration}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#6b7280', fontStyle: 'italic' }}>
              No CI pipeline data available
            </p>
          )}
        </div>

        {/* Chat Panel Section */}
        <div style={{ 
          flex: 1, 
          padding: '24px',
          backgroundColor: '#f8fafc',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <h2 style={{ 
            margin: '0 0 20px', 
            fontSize: '18px', 
            fontWeight: '600',
            color: '#111827'
          }}>
            AI Security Analysis
          </h2>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <ChatPanel selectedCommit={selectedCommit} />
          </div>
        </div>
      </main>
    </div>
  );
}