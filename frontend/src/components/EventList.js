import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const EventList = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ws, setWs] = useState(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    fetchEvents();
    connectWebSocket();

    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, []);

  const connectWebSocket = () => {
    const wsUrl = process.env.REACT_APP_WS_URL || 'ws://localhost:5000';
    const websocket = new WebSocket(wsUrl);

    websocket.onopen = () => {
      console.log('WebSocket connected');
    };

    websocket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === 'NEW_REGISTRATION' || data.type === 'REGISTRATION_UPDATE') {
        fetchEvents();
      }
    };

    websocket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    setWs(websocket);
  };

  const fetchEvents = async () => {
    try {
      const response = await api.get('/events');
      setEvents(response.data.events);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEventClick = (eventId) => {
    navigate(`/events/${eventId}`);
  };

  const handleCreateEvent = () => {
    navigate('/create-event');
  };

  if (loading) {
    return <div style={styles.loading}>Loading events...</div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>Campus Events</h1>
        {(user.role === 'organizer' || user.role === 'admin') && (
          <button onClick={handleCreateEvent} style={styles.createButton}>
            Create Event
          </button>
        )}
      </div>

      <div style={styles.eventGrid}>
        {events.length === 0 ? (
          <p style={styles.noEvents}>No events available</p>
        ) : (
          events.map((event) => (
            <div
              key={event._id}
              style={styles.eventCard}
              onClick={() => handleEventClick(event._id)}
            >
              <div style={styles.eventCategory}>{event.category}</div>
              <h3 style={styles.eventTitle}>{event.title}</h3>
              <p style={styles.eventDescription}>{event.description}</p>
              <div style={styles.eventDetails}>
                <div style={styles.eventDate}>
                  📅 {new Date(event.date).toLocaleDateString()}
                </div>
                <div style={styles.eventLocation}>📍 {event.location}</div>
              </div>
              <div style={styles.eventFooter}>
                <span style={styles.attendees}>
                  👥 {event.approvedAttendees}/{event.maxAttendees}
                </span>
                <span style={{
                  ...styles.status,
                  backgroundColor: event.status === 'upcoming' ? '#28a745' : '#6c757d'
                }}>
                  {event.status}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '20px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px',
  },
  createButton: {
    padding: '10px 20px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  eventGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
  },
  eventCard: {
    backgroundColor: 'white',
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '20px',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  eventCategory: {
    display: 'inline-block',
    padding: '4px 8px',
    backgroundColor: '#007bff',
    color: 'white',
    borderRadius: '4px',
    fontSize: '12px',
    marginBottom: '10px',
    textTransform: 'uppercase',
  },
  eventTitle: {
    marginBottom: '10px',
    color: '#333',
  },
  eventDescription: {
    color: '#666',
    fontSize: '14px',
    marginBottom: '15px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical',
  },
  eventDetails: {
    marginBottom: '15px',
  },
  eventDate: {
    fontSize: '14px',
    color: '#666',
    marginBottom: '5px',
  },
  eventLocation: {
    fontSize: '14px',
    color: '#666',
  },
  eventFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '15px',
    borderTop: '1px solid #eee',
  },
  attendees: {
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#333',
  },
  status: {
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '12px',
    color: 'white',
    textTransform: 'capitalize',
  },
  loading: {
    textAlign: 'center',
    padding: '50px',
    fontSize: '18px',
    color: '#666',
  },
  noEvents: {
    textAlign: 'center',
    padding: '50px',
    color: '#666',
  },
};

export default EventList;
