import { Link } from 'react-router-dom';
import mercedesBg from '../assets/mercedes.jpg';

const HIGHLIGHTS = [
  { num: '01', title: 'True Price Transparency', desc: 'Complete itemized breakdown of rent, GST, insurance, delivery, extra km rate, and refundable deposit upfront.' },
  { num: '02', title: 'Smart Condition Reports', desc: 'Before-pickup and return photo reports of exterior, tyres, fuel, and odometer saved for both customer and retailer.' },
  { num: '03', title: 'Live Booking Tracker', desc: 'Real-time 5-stage progress from Booking Confirmed to Preparation, Ready for Pickup, Active, and Return Completed.' },
  { num: '04', title: 'Smart Car Comparison', desc: 'Compare 2–3 cars side by side on mileage, seats, daily price, included km, and security deposit.' },
  { num: '05', title: 'Deposit Refund Tracker', desc: 'Track refundable deposit status, any deductions with proof, and expected refund date clearly.' },
  { num: '06', title: '24/7 Roadside Assistance', desc: 'Emergency breakdown help, towing assistance, and replacement-car requests straight from your dashboard.' },
  { num: '07', title: 'Flexible Rental Modes', desc: 'Self-drive or chauffeur-driven bookings across hourly, daily, weekly, and monthly plans.' },
  { num: '08', title: 'Trip Cost Estimator', desc: 'Estimate total road-trip budget including rental, fuel, highway tolls, and extra-km charges before booking.' },
  { num: '09', title: 'Verified Car Profiles', desc: 'View verified RC, insurance policy, PUC certificate, service history, and cleanliness grade on every vehicle.' },
  { num: '10', title: 'Loyalty & Referral Credits', desc: 'Earn ₹250 loyalty credits per completed trip and share referral codes for instant booking discounts.' }
];

export default function Home({ user }) {
  return (
    <div>
      <section
        className="hero-mercedes"
        style={{ backgroundImage: `url(${mercedesBg})` }}
      >
        <div className="hero-overlay" />

        <div className="hero-inner">
          <div className="hero-content-box">
            <span className="hero-tag">
              CarSaathi · Fleet Availability & Booking Platform
            </span>

            <h1 className="hero-title">
              Transparent <span>Car Rental</span> & Private Fleet Management
            </h1>

            <p className="hero-subtitle">
              CarSaathi connects independent vehicle retailers with verified customers. Every retailer manages their own private fleet with photos, pricing, documents, and schedules — while customers compare cars, estimate trip budgets, and track bookings live.
            </p>

            <div className="hero-actions">
              {!user ? (
                <>
                  <Link to="/auth?role=customer" className="btn btn-primary">
                    Login as Customer →
                  </Link>
                  <Link to="/auth?role=retailer" className="btn btn-white">
                    Login as Retailer
                  </Link>
                </>
              ) : (
                <Link
                  to={
                    user.role === 'retailer'
                      ? '/retailer-dashboard'
                      : '/customer-dashboard'
                  }
                  className="btn btn-blue"
                >
                  Open {user.role === 'retailer' ? 'Retailer' : 'Customer'} Dashboard →
                </Link>
              )}
            </div>

            <div className="hero-meta-strip">
              <div className="hero-meta-item">
                <strong>Category</strong>
                <span>Fleet Availability & Mobility</span>
              </div>
              <div className="hero-meta-item">
                <strong>Entity Privacy</strong>
                <span>Isolated Retailer Portals</span>
              </div>
              <div className="hero-meta-item">
                <strong>Pricing</strong>
                <span>100% Upfront Breakdown</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="section-wrap">
        <div className="section-head">
          <span className="section-kicker">About CarSaathi</span>
          <h2 className="section-title">10 Built-In Capabilities for Customers & Retailers</h2>
          <p className="section-desc">
            Vehicles are only visible after signing in. Choose your role to access either the multi-retailer Customer Portal or your private Retailer Fleet Portal.
          </p>
        </div>

        <div className="minimal-grid-3">
          {HIGHLIGHTS.map((item) => (
            <div key={item.num} className="minimal-card">
              <span className="step-tag">Feature {item.num}</span>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '17px' }}>{item.title}</h3>
              <p style={{ margin: 0, fontSize: '14px', color: '#475569' }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="band-white">
        <div className="section-wrap">
          <div className="minimal-grid-2">
            <div className="minimal-card">
              <span className="card-badge-label">Customer Portal</span>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '21px' }}>
                Compare, Estimate & Book With Zero Surprises
              </h3>
              <p style={{ margin: 0, fontSize: '14px', color: '#475569' }}>
                Logged-in customers can browse cars added by all retailers, compare up to 3 vehicles, verify RC/insurance documents, track live pickup stages, and monitor deposit refunds.
              </p>
              <ul className="clean-list">
                <li>See all available vehicles across multiple retailers</li>
                <li>Flexible hourly, daily, weekly & monthly rental plans</li>
                <li>24/7 Emergency Roadside Assistance & Loyalty Rewards</li>
              </ul>
              <Link to="/auth?role=customer" className="btn btn-primary btn-sm">
                Enter Customer Portal →
              </Link>
            </div>

            <div className="minimal-card">
              <span className="card-badge-label">Retailer Portal</span>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '21px' }}>
                Separate Private Entity Per Fleet Owner
              </h3>
              <p style={{ margin: 0, fontSize: '14px', color: '#475569' }}>
                Each retailer operates independently. You only view your own cars, your own customer requests, condition inspection photos, and deposit refund settlements.
              </p>
              <ul className="clean-list">
                <li>Upload photos, pricing, deposits, mileage & RC/insurance docs</li>
                <li>Advance bookings through all 5 live tracker stages</li>
                <li>Handle roadside alerts & deposit inspection settlements</li>
              </ul>
              <Link to="/auth?role=retailer" className="btn btn-blue btn-sm">
                Enter Retailer Portal →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="footer-bar">
        <strong>CarSaathi</strong> — Minimalist Fleet Availability, Telematics & Booking Platform
      </footer>
    </div>
  );
}
