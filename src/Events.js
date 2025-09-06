import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Events.css';
import { useAuth } from './AuthContext';

const Events = () => {
  const { isAuthenticated } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [selectedDate, setSelectedDate] = useState('All');
  const [activeFilter, setActiveFilter] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/events');
      if (response.ok) {
        const data = await response.json();
        setEvents(data);
      }
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredEvents = events.filter(event => {
    const eventDate = new Date(event.date).toLocaleDateString();
    const eventPrice = event.price === 0 ? 'Free' : 'Paid';
    
    return (
      event.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (selectedCategory === 'All' || event.category === selectedCategory) &&
      (selectedLocation === 'All' || event.location.includes(selectedLocation)) &&
      (selectedDate === 'All' || eventDate.includes(selectedDate)) &&
      (!activeFilter || 
        (activeFilter.type === 'price' && eventPrice === activeFilter.value))
    );
  });

  const categories = ['All', 'Music', 'Tech', 'Food', 'Sports', 'Art', 'Business'];
  const locations = ['All', ...new Set(events.map(event => event.location))];
  const dates = ['All'];

  return (
    <div className="homepage">
      <nav className="navbar">
        <div className="container">
          <Link to="/" className="navbar-brand">Eventra</Link>
          <div className="navbar-links">
            <Link to="/">Home</Link>
            <Link to="/events">Events</Link>
            <Link to="/about">About</Link>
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

      <main className="main-content">
        <section className="browse-events">
          <div className="container">
            <h1 className="events-header">All Events</h1>
            
            <div className="events-filters">
              <div className="search-filter">
                <input
                  type="text"
                  placeholder="Search events..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="dropdown-filters">
                <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>

                <select value={selectedLocation} onChange={(e) => setSelectedLocation(e.target.value)}>
                  {locations.map(location => (
                    <option key={location} value={location}>{location}</option>
                  ))}
                </select>

                <select value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}>
                  {dates.map(date => (
                    <option key={date} value={date}>{date}</option>
                  ))}
                </select>
              </div>

              <div className="button-filters">
                <button 
                  className={activeFilter?.type === 'price' && activeFilter?.value === 'Free' ? 'active' : ''}
                  onClick={() => setActiveFilter({ type: 'price', value: 'Free' })}
                >Free</button>
                <button 
                  className={activeFilter?.type === 'price' && activeFilter?.value === 'Paid' ? 'active' : ''}
                  onClick={() => setActiveFilter({ type: 'price', value: 'Paid' })}
                >Paid</button>
                <button 
                  className={activeFilter?.type === 'type' && activeFilter?.value === 'Online' ? 'active' : ''}
                  onClick={() => setActiveFilter({ type: 'type', value: 'Online' })}
                >Online</button>
                <button 
                  className={activeFilter?.type === 'type' && activeFilter?.value === 'In-person' ? 'active' : ''}
                  onClick={() => setActiveFilter({ type: 'type', value: 'In-person' })}
                >In-person</button>
                <button className="clear-filters" onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('All');
                  setSelectedLocation('All');
                  setSelectedDate('All');
                  setActiveFilter(null);
                }}>Clear All</button>
              </div>
            </div>

            <div className="events-grid">
              {loading ? (
                <div className="loading">Loading events...</div>
              ) : filteredEvents.length > 0 ? (
                <div className="events-list">
                  {filteredEvents.map(event => (
                    <div key={event._id} className="event-card">
                      <img src={event.image ? `http://localhost:5000${event.image}` : "https://via.placeholder.com/300x200"} alt={event.title} className="event-image" />
                      <div className="event-content">
                        <h3>{event.title}</h3>
                        <p className="event-description">{event.description}</p>
                        <div className="event-meta">
                          <span>📅 {new Date(event.date).toLocaleDateString()} | {event.time}</span>
                          <span>📍 {event.location}</span>
                        </div>
                        <div className="event-tags">
                          <span className="tag">{event.category}</span>
                          <span className="tag">{event.price === 0 ? 'Free' : `$${event.price}`}</span>
                        </div>
                        <Link to={`/events/${event._id}`} className="view-button">View Details</Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-events">
                  <p>No events found matching your criteria.</p>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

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

export default Events;