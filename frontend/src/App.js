import React, { useState, useEffect, Component } from 'react';
import { Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { PWAProvider } from './context/PWAContext';
import InstallAppBanner from './components/InstallAppBanner';
import Home from './pages/Home';
import About from './pages/About';
import ActivitiesAndAnnouncements from './pages/ActivitiesAndAnnouncements';
import Media from './pages/Media';
import Contact from './pages/Contact';
import Donation from './pages/Donation';
import Payment from './pages/Payment';
import Admin from './pages/Admin';
import Login from './pages/Login';

function PrivateRoute({ children }) {
  const [, setAuthTick] = useState(0);

  useEffect(() => {
    const onAuthChange = () => setAuthTick((t) => t + 1);
    window.addEventListener('ksm-auth-change', onAuthChange);
    window.addEventListener('storage', onAuthChange);
    return () => {
      window.removeEventListener('ksm-auth-change', onAuthChange);
      window.removeEventListener('storage', onAuthChange);
    };
  }, []);

  const authData = localStorage.getItem('authData');
  const isAdmin = localStorage.getItem('isAdmin');
  
  console.log('PrivateRoute check:', { authData: !!authData, isAdmin });
  
  if (authData && isAdmin === 'true') {
    try {
      const parsed = JSON.parse(authData);
      const now = Date.now();
      const tokenAge = now - parsed.timestamp;
      
      console.log('Token age:', tokenAge, 'hours:', tokenAge / (1000 * 60 * 60));
      
      // Token expires after 24 hours
      if (tokenAge < 24 * 60 * 60 * 1000) {
        console.log('Authentication valid, rendering admin dashboard');
        return children;
      } else {
        console.log('Token expired, redirecting to login');
        // Token expired, clear storage
        localStorage.removeItem('authData');
        localStorage.removeItem('isAdmin');
        return <Login />;
      }
    } catch (err) {
      console.log('Invalid auth data:', err);
      // Invalid auth data, clear storage
      localStorage.removeItem('authData');
      localStorage.removeItem('isAdmin');
      return <Login />;
    }
  }
  
  console.log('No auth data found, redirecting to login');
  return <Login />;
}

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || 'Unexpected rendering error' };
  }

  componentDidCatch(error, info) {
    console.error('AppErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '40px 20px', textAlign: 'center', fontFamily: 'serif', maxWidth: 560, margin: '60px auto' }}>
          <h2 style={{ color: '#681313', marginBottom: 12 }}>Kolar Sringeri Sri Shankara Math</h2>
          <p style={{ marginBottom: 16 }}>A display update occurred. Please reload the page to load the latest version.</p>
          <p style={{ fontSize: '0.85rem', color: '#666', marginBottom: 20 }}>{this.state.errorMessage}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{ padding: '10px 20px', background: '#681313', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 700 }}
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <PWAProvider>
          <AppErrorBoundary>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/activities" element={<ActivitiesAndAnnouncements />} />
              <Route path="/announcements" element={<ActivitiesAndAnnouncements initialTab="announcement" />} />
              <Route path="/media" element={<Media />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/donation" element={<Donation />} />
              <Route path="/payment" element={<Payment />} />
              <Route path="/login" element={<Login />} />
              <Route path="/admin" element={<PrivateRoute><Admin /></PrivateRoute>} />
            </Routes>
          </AppErrorBoundary>
          <InstallAppBanner />
        </PWAProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
