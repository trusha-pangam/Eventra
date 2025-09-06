import { useLocation, Link } from 'react-router-dom';
import { useMemo, useState } from 'react';

const Payment = () => {
  const location = useLocation();
  const { amount = 0, eventTitle = 'Event', quantity = 1 } = location.state || {};
  const [method, setMethod] = useState('card');

  const displayAmount = useMemo(() => {
    const n = Number(amount);
    return isNaN(n) ? 0 : n;
  }, [amount]);

  const handlePay = (e) => {
    e.preventDefault();
    alert(`Payment successful for ${eventTitle} (${quantity} ticket${quantity > 1 ? 's' : ''}) - $${displayAmount.toFixed(2)} via ${method.toUpperCase()}`);
    window.location.href = '/profile?tab=events';
  };

  return (
    <div className="homepage" style={{ padding: '40px 0' }}>
      <nav className="navbar">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Link to="/" className="navbar-brand">Eventra</Link>
          <div className="navbar-links">
            <Link to="/">Home</Link>
            <Link to="/events">Events</Link>
          </div>
        </div>
      </nav>

      <main className="main-content">
        <section className="organise-section">
          <div className="container">
            <div className="event-form-container">
              <h2 className="section-title" style={{ marginBottom: 20 }}>Payment</h2>
              <p style={{ margin: '8px 0', fontWeight: 600 }}>{eventTitle}</p>
              <p style={{ margin: '8px 0' }}>Tickets: {quantity}</p>
              <p style={{ margin: '8px 0', marginBottom: 20 }}>Total: ${displayAmount.toFixed(2)}</p>
              <form onSubmit={handlePay} className="event-form">
                <div className="form-group">
                  <label>Payment Method</label>
                  <select value={method} onChange={(e) => setMethod(e.target.value)}>
                    <option value="card">Card</option>
                    <option value="upi">UPI</option>
                    <option value="cod">Pay at Venue</option>
                  </select>
                </div>
                {method === 'card' && (
                  <div className="form-row">
                    <div className="form-group">
                      <label>Card Number</label>
                      <input type="text" placeholder="1234 5678 9012 3456" pattern="[0-9\s]{13,19}" title="Please enter a valid card number" maxLength="19" required />
                    </div>
                    <div className="form-group">
                      <label>Expiry</label>
                      <input type="text" placeholder="MM/YY" pattern="(0[1-9]|1[0-2])\/([0-9]{2})" title="Please enter MM/YY format" maxLength="5" required />
                    </div>
                    <div className="form-group">
                      <label>CVV</label>
                      <input type="password" placeholder="123" pattern="[0-9]{3,4}" title="Please enter 3 or 4 digit CVV" maxLength="4" required />
                    </div>
                  </div>
                )}
                {method === 'upi' && (
                  <div className="form-group">
                    <label>UPI ID</label>
                    <input type="text" placeholder="name@bank" pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+" title="Please enter a valid UPI ID" required />
                  </div>
                )}
                <button type="submit" className="btn btn-primary">Pay ${displayAmount.toFixed(2)}</button>
              </form>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Payment;


