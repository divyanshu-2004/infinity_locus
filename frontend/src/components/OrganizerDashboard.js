import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

const OrganizerDashboard = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ws, setWs] = useState(null);
  const { eventId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    fetchRegistrations();
    connectWebSocket();

    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [eventId]);

  const connectWebSocket = () => {
    const wsUrl = process.env.REACT_APP_WS_URL || 'ws://localhost:5000';
    const websocket = new WebSocket(wsUrl);

    websocket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if ((data.type === 'NEW_REGISTRATION' || data.type === 'REGISTRATION_UPDATE') && 
          data.eventId === eventId) {
        fetchRegistrations();
      }
    };

    setWs(websocket);
  };

  const fetchRegistrations = async () => {
    try {
      const response = await api.get(`/registrations/events/${eventId}`);
      setRegistrations(response.data.registrations);
    } catch (error) {
      console.error('Error fetching registrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (registrationId, status) => {
    try {
      await api.patch(`/registrations/${registrationId}/status`, { status });
      fetchRegistrations();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update status');
    }
  };

  if (loading) {
    return <div style={styles.loading}>Loading registrations...</div>;
  }

  const pending = registrations.filter(r => r.status === 'pending');
  const approved = registrations.filter(r => r.status === 'approved');
  const rejected = registrations.filter(r => r.status === 'rejected');

  return (
    <div style={styles.container}>
      <button onClick={() => navigate(`/events/${eventId}`)} style={styles.backButton}>
        ← Back to Event
      </button>

      <h1 style={styles.title}>Manage Registrations</h1>

      <div style={styles.stats}>
        <div style={styles.statCard}>
          <div style={styles.statNumber}>{pending.length}</div>
          <div style={styles.statLabel}>Pending</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statNumber}>{approved.length}</div>
          <div style={styles.statLabel}>Approved</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statNumber}>{rejected.length}</div>
          <div style={styles.statLabel}>Rejected</div>
        </div>
      </div>

      {['pending', 'approved', 'rejected'].map((status) => {
        const filtered = registrations.filter(r => r.status === status);
        if (filtered.length === 0) return null;

        return (
          <div key={status} style={styles.section}>
            <h2 style={styles.sectionTitle}>
              {status.charAt(0).toUpperCase() + status.slice(1)} ({filtered.length})
            </h2>
            <div style={styles.table}>
              {filtered.map((reg) => (
                <div key={reg._id} style={styles.row}>
                  <div style={styles.userInfo}>
                    <div style={styles.userName}>{reg.user.name}</div>
                    <div style={styles.userEmail}>{reg.user.email}</div>
                    <div style={styles.registeredDate}>
                      Registered: {new Date(reg.registeredAt).toLocaleDateString()}
                    </div>
                  </div>
                  {status === 'pending' && (
                    <div style={styles.actions}>
                      <button
                        onClick={() => handleStatusUpdate(reg._id, 'approved')}
                        style={{ ...styles.button, ...styles.approveButton }}
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(reg._id, 'rejected')}
                        style={{ ...styles.button, ...styles.rejectButton }}
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {registrations.length === 0 && (
        <p style={styles.noData}>No registrations yet</p>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '20px',
  },
  backButton: {
    padding: '8px 16px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    marginBottom: '20px',
  },
  title: {
    marginBottom: '30px',
    color: '#333',
  },
  stats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '20px',
    marginBottom: '40px',
  },
  statCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    textAlign: 'center',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
  },
  statNumber: {
    fontSize: '36px',
    fontWeight: 'bold',
    color: '#007bff',
    marginBottom: '5px',
  },
  statLabel: {
    fontSize: '14px',
    color: '#666',
    textTransform: 'uppercase',
  },
  section: {
    marginBottom: '30px',
  },
  sectionTitle: {
    marginBottom: '15px',
    color: '#333',
  },
  table: {
    backgroundColor: 'white',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
  },
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px',
    borderBottom: '1px solid #eee',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '5px',
  },
  userEmail: {
    fontSize: '14px',
    color: '#666',
    marginBottom: '5px',
  },
  registeredDate: {
    fontSize: '12px',
    color: '#999',
  },
  actions: {
    display: 'flex',
    gap: '10px',
  },
  button: {
    padding: '8px 16px',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 'bold',
    color: 'white',
  },
  approveButton: {
    backgroundColor: '#28a745',
  },
  rejectButton: {
    backgroundColor: '#dc3545',
  },
  loading: {
    textAlign: 'center',
    padding: '50px',
    fontSize: '18px',
    color: '#666',
  },
  noData: {
    textAlign: 'center',
    padding: '50px',
    color: '#666',
  },
};

export default OrganizerDashboard;
