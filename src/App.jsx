import React, { useState } from 'react';
import { RestaurantProvider } from './context/RestaurantContext';
import AromaCanvas from './components/AromaCanvas';
import CustomerPOS from './components/CustomerPOS';
import AdminPanel from './components/AdminPanel';
import { UtensilsCrossed, MonitorPlay, ShieldAlert, Sparkles, Clock } from 'lucide-react';

function App() {
  const [activeView, setActiveView] = useState('pos'); // 'pos' or 'admin'
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

  // Keep time updated
  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <RestaurantProvider>
      {/* Premium canvas particle background */}
      <AromaCanvas />

      {/* Main Container */}
      <div className="app-container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        
        {/* Main Header / Navigation */}
        <header className="glass-panel app-header">
          {/* Logo Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary-hover)))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 15px hsl(var(--primary) / 0.4)'
              }}
            >
              <UtensilsCrossed size={20} color="#000" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <h1 style={{ fontSize: '1.3rem', fontWeight: '800', letterSpacing: '-0.02em', color: '#fff', margin: 0 }}>
                  AROMA FUSION
                </h1>
                <Sparkles size={14} color="hsl(var(--primary))" />
              </div>
              <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.75rem', fontWeight: '500', marginTop: '1px' }}>
                EXPRESS BILLING & KITCHEN POS
              </p>
            </div>
          </div>

          {/* View Toggles */}
          <div
            style={{
              display: 'flex',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              borderRadius: '99px',
              padding: '4px',
              gap: '4px'
            }}
          >
            <button
              onClick={() => setActiveView('pos')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 20px',
                borderRadius: '99px',
                border: 'none',
                background: activeView === 'pos' ? 'hsl(var(--primary))' : 'transparent',
                color: activeView === 'pos' ? '#000' : 'hsl(var(--text-secondary))',
                fontSize: '0.85rem',
                fontFamily: 'var(--font-heading)',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'var(--transition-smooth)'
              }}
            >
              <MonitorPlay size={15} />
              Billing Terminal (POS)
            </button>
            
            <button
              onClick={() => setActiveView('admin')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 20px',
                borderRadius: '99px',
                border: 'none',
                background: activeView === 'admin' ? 'hsl(var(--primary))' : 'transparent',
                color: activeView === 'admin' ? '#000' : 'hsl(var(--text-secondary))',
                fontSize: '0.85rem',
                fontFamily: 'var(--font-heading)',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'var(--transition-smooth)'
              }}
            >
              <ShieldAlert size={15} />
              Admin Control Center
            </button>
          </div>

          {/* Clock Info widget */}
          <div className="clock-widget">
            <Clock size={14} />
            <span style={{ fontWeight: '600', fontFamily: 'monospace' }}>{currentTime}</span>
            <span style={{ color: 'hsl(var(--text-muted))' }}>| Terminal 01</span>
          </div>
        </header>

        {/* Central Display space */}
        <main style={{ flex: 1, display: 'flex', zIndex: 1 }}>
          {activeView === 'pos' ? <CustomerPOS /> : <AdminPanel />}
        </main>
      </div>
    </RestaurantProvider>
  );
}

export default App;
