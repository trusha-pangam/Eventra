import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import './EventDetails.css';
import { useAuth } from './AuthContext';

const EventDetails = () => {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showRegister, setShowRegister] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [numPeople, setNumPeople] = useState(1);


  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchEvent = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/events/${id}`);
        if (response.ok) {
          const eventData = await response.json();
          setEvent(eventData);
        }
      } catch (error) {
        console.error('Error fetching event:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);



  if (loading) {
    return <div>Loading...</div>;
  }

  if (!event) {
    return <div>Event not found</div>;
  }
  
  const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location || '')}`;

  const numericPrice = event.price || 0;

  const totalPrice = numericPrice * (isNaN(numPeople) ? 0 : numPeople);

  const handleRegisterClick = () => {
    if (!isAuthenticated) {
      setShowLoginPrompt(true);
      return;
    }
    setShowRegister(true);
  };

  const handleLoginRedirect = () => {
    navigate('/login', { state: { from: `/event/${id}`, message: 'Please log in to register for this event' } });
  };

  const handleCloseLoginPrompt = () => {
    setShowLoginPrompt(false);
  };



  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const storedUser = localStorage.getItem('user');
      const userData = JSON.parse(storedUser);
      console.log('Registering with userId:', userData.id);
      
      const response = await fetch(`http://localhost:5000/api/events/${event._id}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ numPeople, userId: userData.id })
      });
      
      if (response.ok) {
        const data = await response.json();
        setEvent(data.event); // Update event with new registered count
        
        if (numericPrice > 0) {
          // Redirect to payment for paid events
          navigate('/payment', { 
            state: { 
              amount: totalPrice, 
              eventTitle: event.title, 
              quantity: numPeople,
              eventId: event._id
            } 
          });
        } else {
          // Complete registration for free events
          alert(`Registration successful for ${numPeople} ${numPeople === 1 ? 'person' : 'people'}`);
          setShowRegister(false);
          setNumPeople(1);
        }
      } else {
        const errorData = await response.json();
        alert(errorData.error);
      }
    } catch (error) {
      console.error('Registration error:', error);
      alert('Registration failed. Please try again.');
    }
  };

  return (
    <div className="homepage">
      {/* Navbar */}
      <nav className="navbar">
        <div className="container navbar-container">
          <Link to="/" className="navbar-brand">EventPro</Link>
          <div className="navbar-links">
            <Link to="/">Home</Link>
            <Link to="/events">Events</Link>
            {isAuthenticated ? (
              <>
                <Link to="/organise">Organise</Link>
                <Link to="/profile">Profile</Link>
              </>
            ) : (
              <>
                <Link to="/login" className="auth-link">Login</Link>
                <Link to="/signup" className="auth-link signup">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <div className="event-detail">
        {/* Hero Section */}
        <section className="event-hero" style={{ backgroundImage: `url(${event.image ? `http://localhost:5000${event.image}` : 'https://via.placeholder.com/1200x400'})` }}>
          <div className="container">
            <h1>{event.title}</h1>
          </div>
        </section>

        {/* Main Content */}
        <div className="container main-content">
          <div className="event-details">
            {/* Event Information */}
            <section className="event-info">
              <h2>Event Information</h2>
              <div className="info-grid">
                <div className="info-item">
                  <span className="icon">📅</span>
                  <div>
                    <h3>Date & Time</h3>
                    <p>{new Date(event.date).toLocaleDateString()}</p>
                    <p>{event.time}</p>
                  </div>
                </div>

                <div className="info-item">
                  <span className="icon">📍</span>
                  <div>
                    <h3>Location</h3>
                    <p>{event.location}</p>
                    <a
                      className="map-button"
                      href={mapHref}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View on Map
                    </a>
                  </div>
                </div>

                <div className="info-item">
                  <span className="icon">💰</span>
                  <div>
                    <h3>Price</h3>
                    <p>{event.price === 0 ? 'Free Admission' : `$${event.price}`}</p>
                    {event.price !== 0 && <p className="note">+ processing fees</p>}
                  </div>
                </div>
              </div>
            </section>

            {/* Event Description */}
            <section className="event-description">
              <h2>About This Event</h2>
              <p>{event.description}</p>
            </section>

            {/* CTA Button */}
            <div className="cta-section">
              <button className="register-button" onClick={handleRegisterClick}>Register Now</button>
            </div>

            {/* Organizer Info */}
            <section className="organizer-info">
              <h2>Organizer</h2>
              <div className="organizer-details">
                <h3>{event.organizerId?.name || 'Event Organizer'}</h3>
                <div className="contact-details">
                  <p><span className="icon">✉️</span> {event.organizerId?.email || 'contact@eventpro.com'}</p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Login Prompt Modal */}
      {showLoginPrompt && (
        <div className="registration-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Login Required</h2>
              <button className="close-button" onClick={handleCloseLoginPrompt}>×</button>
            </div>
            <div className="modal-body">
              <p>You need to be logged in to register for this event.</p>
            </div>
            <div className="modal-footer">
              <button className="cancel-button" onClick={handleCloseLoginPrompt}>Cancel</button>
              <button className="login-button" onClick={handleLoginRedirect}>Log In</button>
            </div>
          </div>
        </div>
      )}

      {/* Registration Modal */}
      {showRegister && (
        <div className="registration-modal">
          <div className="modal-content" style={{ maxHeight: '80vh', overflowY: 'scroll', scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            <div className="modal-header">
              <h2>Register for {event.title}</h2>
              <button className="close-button" onClick={() => setShowRegister(false)}>×</button>
            </div>
            
            {numericPrice > 0 ? (
              <p className="price-display">Price per ticket: ${numericPrice.toFixed(2)}</p>
            ) : (
              <p className="price-display">This is a free event</p>
            )}
            
            <p className="capacity-display">Available spots: {event.capacity - event.registeredCount} / {event.capacity}</p>
            
            {/* Show sales info to organizer */}
            {user && event.organizerId && event.organizerId._id === user.id && (
              <div className="organizer-sales-info" style={{ background: '#f8f9fa', padding: '15px', borderRadius: '8px', margin: '15px 0' }}>
                <h4>Sales Information</h4>
                <div style={{ display: 'flex', gap: '20px', fontSize: '14px' }}>
                  <span>Tickets Sold: {event.registeredCount || 0}</span>
                  <span>Revenue: ${((event.registeredCount || 0) * (event.price || 0)).toFixed(2)}</span>
                  <span>Capacity: {event.capacity}</span>
                </div>
              </div>
            )}
            
            <form onSubmit={handleRegisterSubmit}>
              <div className="form-group">
                <label htmlFor="numPeople">Number of People</label>
                <input
                  id="numPeople"
                  type="number"
                  min="1"
                  max={event.capacity - event.registeredCount}
                  step="1"
                  value={numPeople}
                  onChange={(e) => {
                    const value = Math.max(1, parseInt(e.target.value || '1', 10));
                    const maxAllowed = event.capacity - event.registeredCount;
                    setNumPeople(Math.min(value, maxAllowed));
                  }}
                  onFocus={(e) => e.target.select()}
                  required
                />
                {numPeople > (event.capacity - event.registeredCount) && (
                  <p style={{ color: 'red', fontSize: '12px' }}>Not enough spots available</p>
                )}
              </div>
              
              {numericPrice > 0 && (
                <div className="total-price">Total: ${totalPrice.toFixed(2)}</div>
              )}
              
              <button type="submit" className="submit-button">
                {numericPrice > 0 ? `Pay $${totalPrice.toFixed(2)}` : 'Register Now'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-container">
            <div className="footer-column">
              <h3 className="footer-title">EventPro</h3>
              <p>Your gateway to amazing events</p>
            </div>
            <div className="footer-column">
              <h3 className="footer-title">Quick Links</h3>
              <ul className="footer-links">
                <li><Link to="/">Home</Link></li>
                <li><Link to="/events">Events</Link></li>
                <li><Link to="/create">Create</Link></li>
              </ul>
            </div>
            <div className="footer-column">
              <h3 className="footer-title">Contact Us</h3>
              <div className="contact-info">
                <div className="contact-item">
                  <span className="contact-icon">✉️</span>
                  <span>info@eventpro.com</span>
                </div>
                <div className="contact-item">
                  <span className="contact-icon">📞</span>
                  <span>(555) 123-4567</span>
                </div>
              </div>
            </div>
            <div className="footer-column">
              <h3 className="footer-title">Newsletter</h3>
              <form className="newsletter-form">
                <input type="email" className="newsletter-input" placeholder="Email address" required />
                <button type="submit" className="newsletter-btn">Subscribe</button>
              </form>
            </div>
          </div>
          <div className="footer-bottom">
            <p className="copyright">© {new Date().getFullYear()} EventPro. All rights reserved.</p>
            <div className="legal-links">
              <Link to="/privacy">Privacy</Link>
              <Link to="/terms">Terms</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default EventDetails;