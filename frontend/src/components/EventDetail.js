import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const EventDetail = () => {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    try {
      const response = await api.get(`/events/${id}`);
      setEvent(response.data.event);
    } catch (error) {
      console.error('Error fetching event:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (registering) return;
    
    setRegistering(true);
    try {
      await api.post(`/registrations/events/${id}/register`);
      alert('Registration submitted! Waiting for organizer approval.');
      fetchEvent();
    } catch (error) {
      alert(error.response?.data?.message || 'Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  const handleManageRegistrations = () => {
    navigate(`/events/${id}/registrations`);
  };

  if (loading) {
    return <div style={styles.loading}>Loading event...</div>;
  }

  if (!event) {
    return <div style={styles.loading}>Event not found</div>;
  }

  const isOrganizer = event.organizer._id === user.id || user.role === 'admin';
  const userRegistration = event.userRegistration;
  const canRegister = !userRegistration && event.approvedAttendees < event.maxAttendees;

  return (
    <div style={styles.container}>
      <button onClick={() => navigate('/events')} style={styles.backButton}>
        ← Back to Events
      </button>

      <div style={styles.card}>
        <div style={styles.header}>
          <div>
            <span style={styles.category}>{event.category}</span>
            <h1 style={styles.title}>{event.title}</h1>
            <p style={styles.organizer}>
              Organized by: {event.organizer.name}
            </p>
          </div>
          <span style={{
            ...styles.statusBadge,
            backgroundColor: event.status === 'upcoming' ? '#28a745' : '#6c757d'
          }}>
            {event.status}
          </span>
        </div>

        <div style={styles.details}>
          <div style={styles.detailItem}>
            <strong>📅 Date:</strong> {new Date(event.date).toLocaleString()}
          </div>
          <div style={styles.detailItem}>
            <strong>📍 Location:</strong> {event.location}
          </div>
          <div style={styles.detailItem}>
            <strong>👥 Attendees:</strong> {event.approvedAttendees}/{event.maxAttendees}
          </div>
        </div>

        <div style={styles.description}>
          <h3>Description</h3>
          <p>{event.description}</p>
        </div>

        {userRegistration && (
          <div style={{
            ...styles.registrationStatus,
            backgroundColor: 
              userRegistration.status === 'approved' ? '#d4edda' :
              userRegistration.status === 'rejected' ? '#f8d7da' : '#fff3cd'
          }}>
            Registration Status: <strong>{userRegistration.status.toUpperCase()}</strong>
          </div>
        )}

        <div style={styles.actions}>
          {isOrganizer && (
            <button onClick={handleManageRegistrations} style={styles.manageButton}>
              Manage Registrations
            </button>
          )}
          {user.role === 'student' && canRegister && (
            <button 
              onClick={handleRegister} 
              style={styles.registerButton}
              disabled={registering}
            >
              {registering ? 'Registering...' : 'Register for Event'}
            </button>
          )}
          {user.role === 'student' && !canRegister && !userRegistration && (
            <div style={styles.fullMessage}>Event is full</div>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '800px',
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
  card: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '30px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '30px',
    paddingBottom: '20px',
    borderBottom: '2px solid #eee',
  },
  category: {
    display: 'inline-block',
    padding: '4px 8px',
    backgroundColor: '#007bff',
    color: 'white',
    borderRadius: '4px',
    fontSize: '12px',
    marginBottom: '10px',
    textTransform: 'uppercase',
  },
  title: {
    marginBottom: '10px',
    color: '#333',
  },
  organizer: {
    color: '#666',
    fontSize: '14px',
  },
  statusBadge: {
    padding: '8px 16px',
    borderRadius: '20px',
    color: 'white',
    fontSize: '14px',
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  details: {
    marginBottom: '30px',
  },
  detailItem: {
    marginBottom: '10px',
    fontSize: '16px',
    color: '#333',
  },
  description: {
    marginBottom: '30px',
  },
  registrationStatus: {
    padding: '15px',
    borderRadius: '4px',
    marginBottom: '20px',
    textAlign: 'center',
    fontSize: '16px',
  },
  actions: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'center',
  },
  registerButton: {
    padding: '12px 24px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
  },
  manageButton: {
    padding: '12px 24px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
  },
  fullMessage: {
    padding: '12px 24px',
    backgroundColor: '#ffc107',
    color: '#333',
    borderRadius: '4px',
    fontSize: '16px',
    fontWeight: 'bold',
  },
  loading: {
    textAlign: 'center',
    padding: '50px',
    fontSize: '18px',
    color: '#666',
  },
};

export default EventDetail;
