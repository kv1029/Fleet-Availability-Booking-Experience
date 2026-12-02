import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { cleanEmail } from '../utils/storage';

export default function Auth({ setUser }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const queryRole = searchParams.get('role');
  const initialRole = queryRole === 'retailer' ? 'retailer' : 'customer';

  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function loginDemoAccount(demoRole, demoName, demoEmail) {
    const demoUser = {
      id: Date.now(),
      name: demoName,
      email: cleanEmail(demoEmail),
      role: demoRole
    };
    localStorage.setItem('carRentalUser', JSON.stringify(demoUser));
    setUser(demoUser);
    navigate(demoRole === 'retailer' ? '/retailer-dashboard' : '/customer-dashboard');
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const normalizedEmail = cleanEmail(email);
    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');

    if (isLogin) {
      const found = users.find(
        (u) =>
          cleanEmail(u.email) === normalizedEmail &&
          u.password === password &&
          u.role === role
      );
      if (!found) {
        setError(
          'Invalid credentials or no ' +
            role +
            ' account found. Create an account or use Quick Demo below.'
        );
        return;
      }
      localStorage.setItem('carRentalUser', JSON.stringify(found));
      setUser(found);
      navigate(found.role === 'retailer' ? '/retailer-dashboard' : '/customer-dashboard');
    } else {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      const exists = users.some(
        (u) => cleanEmail(u.email) === normalizedEmail && u.role === role
      );
      if (exists) {
        setError('A ' + role + ' account with this email already exists.');
        return;
      }
      const newUser = {
        id: Date.now(),
        name: name.trim(),
        email: normalizedEmail,
        password,
        role
      };
      users.push(newUser);
      localStorage.setItem('registeredUsers', JSON.stringify(users));
      localStorage.setItem('carRentalUser', JSON.stringify(newUser));
      setUser(newUser);
      navigate(role === 'retailer' ? '/retailer-dashboard' : '/customer-dashboard');
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2 style={{ margin: 0, textAlign: 'center', fontSize: '24px' }}>
          {isLogin ? 'Sign In to CarSaathi' : 'Create Your Account'}
        </h2>
        <p style={{ margin: '6px 0 0 0', textAlign: 'center', fontSize: '13px', color: '#64748b' }}>
          Select whether you are a Customer or a private Retailer
        </p>

        <div className="role-switch">
          <button
            type="button"
            onClick={() => setRole('customer')}
            className={role === 'customer' ? 'role-btn active' : 'role-btn'}
          >
            Customer (Client)
          </button>
          <button
            type="button"
            onClick={() => setRole('retailer')}
            className={role === 'retailer' ? 'role-btn active' : 'role-btn'}
          >
            Retailer (Owner)
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div style={{ marginBottom: '14px' }}>
              <label className="field-label">
                {role === 'retailer' ? 'Retailer / Agency Name' : 'Full Name'}
              </label>
              <input
                type="text"
                required
                className="input-box"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={role === 'retailer' ? 'e.g. Apex Motors' : 'Enter your name'}
              />
            </div>
          )}

          <div style={{ marginBottom: '14px' }}>
            <label className="field-label">Email Address</label>
            <input
              type="email"
              required
              className="input-box"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div style={{ marginBottom: '18px' }}>
            <label className="field-label">Password</label>
            <input
              type="password"
              required
              className="input-box"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className={role === 'retailer' ? 'btn btn-blue' : 'btn btn-primary'}
            style={{ width: '100%' }}
          >
            {isLogin
              ? 'Sign In as ' + (role === 'retailer' ? 'Retailer' : 'Customer')
              : 'Create ' + (role === 'retailer' ? 'Retailer' : 'Customer') + ' Account'}
          </button>
        </form>

        <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
          <p style={{ margin: '0 0 10px 0', fontSize: '11px', textAlign: 'center', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Quick Demo Accounts
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
            <button
              type="button"
              onClick={() => loginDemoAccount('customer', 'Demo Customer', 'customer@drivefleet.in')}
              className="btn btn-outline btn-sm"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => loginDemoAccount('retailer', 'Apex Motors', 'retailer1@drivefleet.in')}
              className="btn btn-outline btn-sm"
            >
              Retailer 1
            </button>
            <button
              type="button"
              onClick={() => loginDemoAccount('retailer', 'Royal Wheels', 'retailer2@drivefleet.in')}
              className="btn btn-outline btn-sm"
            >
              Retailer 2
            </button>
          </div>
        </div>

        <p style={{ margin: '18px 0 0 0', textAlign: 'center', fontSize: '14px', color: '#475569' }}>
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            style={{
              background: 'none',
              border: 'none',
              color: '#0284c7',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  );
}
