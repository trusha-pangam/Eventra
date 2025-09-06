import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Profile.css';

const Profile = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [user, setUser] = useState(null);
  const [appRating, setAppRating] = useState(4.8);
  const [showEventModal, setShowEventModal] = useState(null); // { id, title, date, time, venue }
  const [eventRatings, setEventRatings] = useState({}); // { [eventId]: number }
  const [userEvents, setUserEvents] = useState([]);
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [editingEvent, setEditingEvent] = useState(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  useEffect(() => {
    // Check URL parameters for tab
    const urlParams = new URLSearchParams(location.search);
    const tab = urlParams.get('tab');
    if (tab === 'events') {
      setActiveTab('events');
    }
    
    const fetchUserData = async () => {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          if (userData.isLoggedIn && userData.id) {
            // Fetch fresh user data from API
            const response = await fetch(`http://localhost:5000/api/users/${userData.id}`);
            if (response.ok) {
              const freshUserData = await response.json();
              setUser({
                ...userData,
                name: freshUserData.name,
                email: freshUserData.email,
                phone: freshUserData.phone || '',
                address: freshUserData.address || '',
                bio: userData.bio || '',
                joinDate: new Date(freshUserData.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
              });
            } else {
              setUser({
                ...userData,
                phone: userData.phone || '',
                address: userData.address || ''
              });
            }
            if (typeof userData.appRating === 'number') {
              setAppRating(userData.appRating);
            }
          } else {
            window.location.href = '/login';
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
      } else {
        window.location.href = '/login';
      }
    };
    
    fetchUserData();
  }, [location.search]);

  useEffect(() => {
    const fetchUserEvents = async () => {
      if (user && user.id) {
        try {
          // Fetch organized events
          const organizedResponse = await fetch(`http://localhost:5000/api/events/user/${user.id}`);
          if (organizedResponse.ok) {
            const organizedEvents = await organizedResponse.json();
            setUserEvents(organizedEvents);
          }
          
          // Fetch registered events
          const registeredResponse = await fetch(`http://localhost:5000/api/events/registrations/${user.id}`);
          if (registeredResponse.ok) {
            const registeredEvents = await registeredResponse.json();
            console.log('Registered events:', registeredEvents);
            setRegisteredEvents(registeredEvents);
          } else {
            console.error('Failed to fetch registered events');
          }
        } catch (error) {
          console.error('Error fetching user events:', error);
        }
      }
    };
    
    fetchUserEvents();
  }, [user]);

  if (!user) {
    return <div>Loading...</div>;
  }

  const userData = {
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    bio: user.bio || '',
    address: user.address || '',
    joinDate: user.joinDate || 'January 2023',
    eventsOrganized: 0,
    eventsAttended: 0,
    rating: appRating
  };

  const handleSave = async () => {
    try {
      // Get form values directly from inputs
      const name = document.querySelector('input[name="name"]').value;
      const email = document.querySelector('input[name="email"]').value;
      const phone = document.querySelector('input[name="phone"]').value;
      const address = document.querySelector('input[name="address"]').value;
      
      // Update database
      const response = await fetch(`http://localhost:5000/api/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, phone, address })
      });
      
      if (response.ok) {
        const data = await response.json();
        const updatedUser = { ...user, ...data.user };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        console.log('Profile updated successfully');
      } else {
        const errorData = await response.json();
        console.error('Failed to update profile:', errorData.error);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    }
    setIsEditing(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };



  const handleSaveAppRating = (value) => {
    setAppRating(value);
    setUser((prev) => {
      const updated = { ...(prev || {}), appRating: value, isLoggedIn: true };
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  };

  const openEventModal = (ev) => {
    setShowEventModal(ev);
  };

  const saveEventRating = (eventId, rating) => {
    setEventRatings((prev) => ({ ...prev, [eventId]: rating }));
    setShowEventModal(null);
  };

  const handleDeleteEvent = async (eventId) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        const response = await fetch(`http://localhost:5000/api/events/${eventId}`, {
          method: 'DELETE'
        });
        if (response.ok) {
          setUserEvents(userEvents.filter(event => event._id !== eventId));
          alert('Event deleted successfully');
        } else {
          alert('Failed to delete event');
        }
      } catch (error) {
        console.error('Error deleting event:', error);
        alert('Error deleting event');
      }
    }
  };

  const handleEditEvent = (event) => {
    setEditingEvent(event);
  };

  const handleCancelRegistration = async (eventId, numPeople) => {
    if (window.confirm('Are you sure you want to cancel your registration?')) {
      try {
        const response = await fetch(`http://localhost:5000/api/events/${eventId}/cancel`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ userId: user.id, numPeople })
        });
        
        if (response.ok) {
          setRegisteredEvents(registeredEvents.filter(event => event._id !== eventId));
          alert('Registration cancelled successfully');
        } else {
          const errorData = await response.json();
          alert(errorData.error || 'Failed to cancel registration');
        }
      } catch (error) {
        console.error('Error cancelling registration:', error);
        alert('Error cancelling registration');
      }
    }
  };

  const handleChangePassword = async (currentPassword, newPassword) => {
    try {
      const response = await fetch(`http://localhost:5000/api/users/${user.id}/change-password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      
      if (response.ok) {
        alert('Password updated successfully');
        setShowPasswordModal(false);
      } else {
        const errorData = await response.json();
        alert(errorData.error || 'Failed to update password');
      }
    } catch (error) {
      console.error('Error updating password:', error);
      alert('Error updating password');
    }
  };

  const handleSaveEventEdit = async (eventData) => {
    try {
      const response = await fetch(`http://localhost:5000/api/events/${editingEvent._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData)
      });
      
      if (response.ok) {
        const updatedEvent = await response.json();
        setUserEvents(userEvents.map(event => 
          event._id === editingEvent._id ? updatedEvent : event
        ));
        setEditingEvent(null);
        alert('Event updated successfully');
        // Refresh the events list
        window.location.reload();
      } else {
        alert('Failed to update event');
      }
    } catch (error) {
      console.error('Error updating event:', error);
      alert('Error updating event');
    }
  };

  return (
    <div className="profile-page">
      {/* Navigation */}
      <nav className="navbar">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Link to="/" className="navbar-brand">Eventra</Link>
          <div className="navbar-links">
            <Link to="/">Home</Link>
            <Link to="/events">Events</Link>
            <Link to="/about">About</Link>
            <Link to="/organise">Organise</Link>
            <div className="profile-link">
              <Link to="/profile">Profile</Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Header */}
      <div className="profile-header">
        <div className="container">
          <h1>Profile</h1>
          <p>Manage your account and preferences</p>
        </div>
      </div>

      <div className="container">
        <div className="profile-content">
          {/* Sidebar */}
          <div className="profile-sidebar">
            <div className="profile-card">
              <h2>{userData.name}</h2>
              <p className="user-email">{userData.email}</p>
              <div className="user-stats">
                <div className="stat">
                  <span className="stat-number">{userData.eventsOrganized}</span>
                  <span className="stat-label">Events Organized</span>
                </div>
                <div className="stat">
                  <span className="stat-number">{userData.eventsAttended}</span>
                  <span className="stat-label">Events Attended</span>
                </div>
              </div>
              <div className="user-rating">
                <div className="stars">
                  {[...Array(5)].map((_, i) => (
                    <i key={i} className={`fas fa-star ${i < Math.round(appRating) ? 'filled' : ''}`}></i>
                  ))}
                </div>
                <span className="rating-text">{appRating}/5</span>
              </div>
            </div>

            <nav className="profile-nav">
              <button 
                className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
                onClick={() => setActiveTab('profile')}
              >
                <i className="fas fa-user"></i>
                Profile Info
              </button>
              <button 
                className={`nav-item ${activeTab === 'events' ? 'active' : ''}`}
                onClick={() => setActiveTab('events')}
              >
                <i className="fas fa-calendar"></i>
                My Events
              </button>
              <button 
                className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
                onClick={() => setActiveTab('settings')}
              >
                <i className="fas fa-cog"></i>
                Settings
              </button>
              {null}
            </nav>
          </div>

          {/* Main Content */}
          <div className="profile-main">
            {activeTab === 'profile' && (
              <div className="profile-section">
                <div className="section-header">
                  <h2>Profile Information</h2>
                  <button 
                    className={`btn ${isEditing ? 'btn-secondary' : 'btn-primary'}`}
                    onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                  >
                    {isEditing ? 'Save Changes' : 'Edit Profile'}
                  </button>
                </div>

                <div className="profile-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Full Name</label>
                      <input 
                        type="text" 
                        name="name"
                        defaultValue={userData.name}
                        disabled={!isEditing}
                        className={isEditing ? 'editing' : ''}
                      />
                    </div>
                    <div className="form-group">
                      <label>Email</label>
                      <input 
                        type="email" 
                        name="email"
                        defaultValue={userData.email}
                        disabled={!isEditing}
                        className={isEditing ? 'editing' : ''}
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Phone Number</label>
                      <input 
                        type="tel" 
                        name="phone"
                        defaultValue={userData.phone}
                        disabled={!isEditing}
                        className={isEditing ? 'editing' : ''}
                      />
                    </div>
                    <div className="form-group">
                      <label>Address</label>
                      <input 
                        type="text" 
                        name="address"
                        defaultValue={userData.address}
                        disabled={!isEditing}
                        className={isEditing ? 'editing' : ''}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Bio</label>
                    <textarea 
                      value={userData.bio}
                      onChange={(e) => setUser({...user, bio: e.target.value})}
                      disabled={!isEditing}
                      className={isEditing ? 'editing' : ''}
                      rows="4"
                    ></textarea>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Member Since</label>
                      <input 
                        type="text" 
                        defaultValue={userData.joinDate}
                        disabled
                        className="disabled"
                      />
                    </div>
                    <div className="form-group">
                      <label>Account Status</label>
                      <div className="status-badge active">
                        <i className="fas fa-check-circle"></i>
                        Active
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'events' && (
              <div className="profile-section">
                <div className="section-header">
                  <h2>My Events</h2>
                  <div className="event-filters">
                    <button className="filter-btn active">All</button>
                    <button className="filter-btn">Organized</button>
                    <button className="filter-btn">Attended</button>
                  </div>
                </div>

                <div className="events-list">
                  {/* Organized Events */}
                  {userEvents.map(event => (
                    <div key={`organized-${event._id}`} className="event-item">
                      <div className="event-info">
                        <h3>{event.title}</h3>
                        <p className="event-date">
                          <i className="fas fa-calendar"></i>
                          {new Date(event.date).toLocaleDateString()}
                        </p>
                        <div className="event-meta">
                          <span className="event-type organized">Organized</span>
                          <span className={`event-status ${new Date(event.date) > new Date() ? 'upcoming' : 'completed'}`}>
                            {new Date(event.date) > new Date() ? 'Upcoming' : 'Completed'}
                          </span>
                          <span className="ticket-sales">Sold: {event.registeredCount || 0}/{event.capacity}</span>
                          <span className="revenue">Revenue: ${((event.registeredCount || 0) * (event.price || 0)).toFixed(2)}</span>
                        </div>
                      </div>
                      <div className="event-actions">
                        <button className="btn btn-secondary" onClick={() => openEventModal({...event, venue: event.location})}>View Details</button>
                        <button className="btn btn-primary" onClick={() => handleEditEvent(event)}>Edit Event</button>
                      </div>
                    </div>
                  ))}
                  
                  {/* Registered Events */}
                  {registeredEvents.map(event => (
                    <div key={`registered-${event._id}`} className="event-item">
                      <div className="event-info">
                        <h3>{event.title}</h3>
                        <p className="event-date">
                          <i className="fas fa-calendar"></i>
                          {new Date(event.date).toLocaleDateString()}
                        </p>
                        <div className="event-meta">
                          <span className="event-type attended">Registered</span>
                          <span className={`event-status ${new Date(event.date) > new Date() ? 'upcoming' : 'completed'}`}>
                            {new Date(event.date) > new Date() ? 'Upcoming' : 'Completed'}
                          </span>
                        </div>
                      </div>
                      <div className="event-actions">
                        <button className="btn btn-secondary" onClick={() => openEventModal({...event, venue: event.location})}>View Details</button>
                        <button className="btn btn-warning" onClick={() => handleCancelRegistration(event._id, event.numPeople)}>Cancel Registration</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="profile-section">
                <div className="section-header">
                  <h2>Account Settings</h2>
                </div>

                <div className="settings-list">
                  <div className="setting-item">
                    <div className="setting-info">
                      <h3>Email Notifications</h3>
                      <p>Receive updates about events and activities</p>
                    </div>
                    <label className="toggle">
                      <input type="checkbox" defaultChecked />
                      <span className="slider"></span>
                    </label>
                  </div>

                  <div className="setting-item">
                    <div className="setting-info">
                      <h3>App Rating</h3>
                      <p>Rate your experience with the app</p>
                    </div>
                    <div>
                      <select value={Math.round(appRating)} onChange={(e) => handleSaveAppRating(parseInt(e.target.value, 10))}>
                        {[1,2,3,4,5].map(n => (
                          <option key={n} value={n}>{n} / 5</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="setting-item">
                    <div className="setting-info">
                      <h3>Change Password</h3>
                      <p>Update your account password</p>
                    </div>
                    <button className="btn btn-secondary" onClick={() => setShowPasswordModal(true)}>Change</button>
                  </div>

                  <div className="setting-item">
                    <div className="setting-info">
                      <h3>Logout</h3>
                      <p>Sign out of your account</p>
                    </div>
                    <button className="btn btn-danger" onClick={handleLogout}>Logout</button>
                  </div>
                </div>
              </div>
            )}

            {null}
          </div>
        </div>
      </div>
      {showEventModal && (
        <div className="registration-modal" style={{ zIndex: 1001 }}>
          <div className="modal-content" style={{ maxHeight: '90vh', overflowY: 'scroll', scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            <button className="close-button" onClick={() => setShowEventModal(null)}>×</button>
            <h2>Event Details</h2>
            <div className="form-group">
              <label>Name</label>
              <input type="text" value={showEventModal.title} disabled />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Date</label>
                <input type="text" value={new Date(showEventModal.date).toLocaleDateString()} disabled />
              </div>
              <div className="form-group">
                <label>Time</label>
                <input type="text" value={showEventModal.time || ''} disabled />
              </div>
            </div>
            <div className="form-group">
              <label>Venue</label>
              <input type="text" value={showEventModal.venue || ''} disabled />
            </div>
            
            {/* Show sales info for organized events */}
            {showEventModal.registeredCount !== undefined && (
              <div className="sales-info" style={{ background: '#f8f9fa', padding: '15px', borderRadius: '8px', margin: '15px 0' }}>
                <h4>Sales Information</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div><strong>Tickets Sold:</strong> {showEventModal.registeredCount || 0}</div>
                  <div><strong>Capacity:</strong> {showEventModal.capacity}</div>
                  <div><strong>Revenue:</strong> ${((showEventModal.registeredCount || 0) * (showEventModal.price || 0)).toFixed(2)}</div>
                  <div><strong>Available:</strong> {showEventModal.capacity - (showEventModal.registeredCount || 0)}</div>
                </div>
              </div>
            )}
            
            {/* Only show rating for registered events, not organized ones */}
            {showEventModal.registeredCount === undefined && (
              <div className="form-group">
                <label>Rate this Event</label>
                <select defaultValue={eventRatings[showEventModal.id] || 5} onChange={(e) => saveEventRating(showEventModal.id, parseInt(e.target.value, 10))}>
                  {[1,2,3,4,5].map(n => (
                    <option key={n} value={n}>{n} / 5</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      )}
      
      {editingEvent && (
        <div className="registration-modal" style={{ zIndex: 1001 }}>
          <div className="modal-content" style={{ maxHeight: '80vh', overflowY: 'scroll', scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            <button className="close-button" onClick={() => setEditingEvent(null)}>×</button>
            <h2>Edit Event</h2>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              const eventData = {
                title: formData.get('title'),
                description: formData.get('description'),
                location: formData.get('location'),
                date: formData.get('date'),
                time: formData.get('time'),
                price: parseFloat(formData.get('price')) || 0,
                category: formData.get('category'),
                capacity: parseInt(formData.get('capacity')),
                visibility: editingEvent.visibility
              };
              handleSaveEventEdit(eventData);
            }}>
              <div className="form-group">
                <label>Title</label>
                <input type="text" name="title" defaultValue={editingEvent.title} required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea name="description" defaultValue={editingEvent.description} required />
              </div>
              <div className="form-group">
                <label>Location</label>
                <input type="text" name="location" defaultValue={editingEvent.location} required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Date</label>
                  <input type="date" name="date" defaultValue={editingEvent.date?.split('T')[0]} required />
                </div>
                <div className="form-group">
                  <label>Time</label>
                  <input type="time" name="time" defaultValue={editingEvent.time} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select name="category" defaultValue={editingEvent.category} required>
                    <option value="Music">Music</option>
                    <option value="Technology">Technology</option>
                    <option value="Food">Food</option>
                    <option value="Sports">Sports</option>
                    <option value="Art">Art</option>
                    <option value="Business">Business</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Price ($)</label>
                  <input type="number" name="price" defaultValue={editingEvent.price} min="0" step="0.01" placeholder="0 for free" />
                </div>
                <div className="form-group">
                  <label>Capacity</label>
                  <input type="number" name="capacity" defaultValue={editingEvent.capacity} min="1" required />
                </div>
              </div>
              <div className="form-actions" style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setEditingEvent(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Changes</button>
                <button type="button" className="btn btn-danger" onClick={() => {
                  setEditingEvent(null);
                  handleDeleteEvent(editingEvent._id);
                }}>Delete Event</button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {showPasswordModal && (
        <div className="registration-modal" style={{ zIndex: 1001 }}>
          <div className="modal-content" style={{ maxHeight: '80vh', overflowY: 'scroll', scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            <button className="close-button" onClick={() => setShowPasswordModal(false)}>×</button>
            <h2>Change Password</h2>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              const currentPassword = formData.get('currentPassword');
              const newPassword = formData.get('newPassword');
              const confirmPassword = formData.get('confirmPassword');
              
              if (newPassword !== confirmPassword) {
                alert('New passwords do not match');
                return;
              }
              
              handleChangePassword(currentPassword, newPassword);
            }}>
              <div className="form-group">
                <label>Current Password</label>
                <input type="password" name="currentPassword" required />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input type="password" name="newPassword" required minLength="6" />
              </div>
              <div className="form-group">
                <label>Confirm New Password</label>
                <input type="password" name="confirmPassword" required minLength="6" />
              </div>
              <div className="form-actions" style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowPasswordModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Update Password</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;