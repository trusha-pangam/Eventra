import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import './HomePage.css';

const HomePage = () => {
  const { id } = useParams();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [featuredEvents, setFeaturedEvents] = useState([]);
  
  useEffect(() => {
      window.scrollTo(0, 0);
      // Check if user is logged in
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          if (userData.isLoggedIn) {
            setIsAuthenticated(true);
          }
        } catch (error) {
          console.error('Error parsing stored user data:', error);
          localStorage.removeItem('user');
        }
      }
      
      // Fetch events from database
      fetchEvents();
    }, [id]);
    
  const fetchEvents = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/events');
      if (response.ok) {
        const events = await response.json();
        setFeaturedEvents(events.slice(0, 3)); // Show only first 3 events
      }
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  };



  // Categories data
  // const categories = [
  //   { name: 'Music', icon: '🎵', link: '/events?category=music' },
  //   { name: 'Technology', icon: '💻', link: '/events?category=tech' },
  //   { name: 'Food', icon: '🍔', link: '/events?category=food' },
  //   { name: 'Art', icon: '🎨', link: '/events?category=art' },
  //   { name: 'Sports', icon: '⚽', link: '/events?category=sports' },
  //   { name: 'Business', icon: '💼', link: '/events?category=business' }
  // ];

  // How it works steps
  const howItWorks = [
    {
      number: '1️⃣',
      title: 'Browse Events',
      description: 'Discover amazing events happening near you'
    },
    {
      number: '2️⃣',
      title: 'Book Your Spot',
      description: 'RSVP or purchase tickets in seconds'
    },
    {
      number: '3️⃣',
      title: 'Attend & Enjoy',
      description: 'Have unforgettable experiences'
    }
  ];

  return (
    <div className="homepage">
      <nav className="navbar">
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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



      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-content">
            <div className="hero-text">
              <h1>Discover & Create Amazing Events Near You!</h1>
              <p>From concerts to workshops, find and host events that matter to you.</p>
              
                             <div className="hero-buttons">
                 <Link to="/events" className="btn btn-primary">Browse Events</Link>
                 {isAuthenticated ? (
                   <Link to="/organise" className="btn btn-primary">Organise</Link>
                 ) : (
                   <Link to="/signup" className="btn btn-primary">Organise</Link>
                 )}
               </div>
              
              {/* <div className="search-bar">
                <input 
                  type="text" 
                  placeholder="Search by city, date, or category..." 
                  className="search-input"
                />
                <button className="search-btn">🔍</button>
              </div> */}
            </div>
            <div className="hero-image">
              <img 
                src="https://images.unsplash.com/photo-1511578314322-379afb476865" 
                alt="People enjoying an event" 
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="main-content">
        {/* Featured Events Section */}
        <section className="featured-events">
          <div className="container">
            <h2 className="section-title">Featured Events</h2>
            <div className="events-grid">
              {featuredEvents.map(event => (
                <div key={event._id} className="event-card">
                  <img 
                    src={event.image ? `http://localhost:5000${event.image}` : 'https://via.placeholder.com/300x200'} 
                    alt={event.title} 
                    className="event-image" 
                  />
                  <div className="event-details">
                    <span className="event-category">{event.category}</span>
                    <h3 className="event-title">{event.title}</h3>
                    <p className="event-meta">
                      <span>📅 {new Date(event.date).toLocaleDateString()}</span><br />
                      <span>📍 {event.location}</span>
                    </p>
                    <Link to={`/events/${event._id}`} className="view-button">
                      View Details →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
            <div className="see-more-container">
              <Link to="/events" className="btn btn-primary see-more-btn">See More Events</Link>
            </div>
          </div>
        </section>

        {/* Categories Section
        <section className="categories-section">
          <div className="container">
            <h2 className="section-title">Browse by Category</h2>
            <div className="categories-grid">
              {categories.map((category, index) => (
                <Link 
                  to={category.link} 
                  key={index} 
                  className="category-card"
                >
                  <div className="category-icon">{category.icon}</div>
                  <h3>{category.name}</h3>
                </Link>
              ))}
            </div>
          </div>
        </section> */}

        {/* How It Works Section */}
        <section className="how-it-works">
          <div className="container">
            <h2 className="section-title">How It Works</h2>
            <div className="steps-grid">
              {howItWorks.map((step, index) => (
                <div key={index} className="step">
                  <div className="step-number">{step.number}</div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

       {/* Footer */}
<footer className="footer">
  <div className="container">
    <div className="footer-container">
      {/* About Column */}
      <div className="footer-column">
        <h3 className="footer-title">Eventra</h3>
        <p>Your gateway to amazing events</p>
      </div>

      {/* Quick Links */}
      <div className="footer-column">
        <h3 className="footer-title">Quick Links</h3>
        <ul className="footer-links">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/events">Events</Link></li>
          <li><Link to="/organise">Create</Link></li>
          <li><Link to="/about">About</Link></li>
        </ul>
      </div>

      {/* Contact Us */}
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


    </div>

    {/* Footer Bottom */}
    <div className="footer-bottom">
      <div className="container">
        <div className="footer-bottom-content">
          <p className="copyright">
            © {new Date().getFullYear()} Eventra. All rights reserved.
          </p>
          <div className="legal-links">
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
          </div>
        </div>
      </div>
    </div>
  </div>
</footer>
    </div>
  );
};

export default HomePage;