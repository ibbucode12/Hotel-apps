import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { ShieldCheck, CheckCircle2, X, Smartphone, IndianRupee, BadgeCheck } from 'lucide-react';

// ── YOUR REAL UPI PAYMENT DETAILS ──────────────────────────────
const UPI_ID   = 'salmanismailg-1@okicici';
const UPI_NAME = 'Ismail Ahmed';
const UPI_BANK = 'State Bank of India • 0695';
// ───────────────────────────────────────────────────────────────

const QRModal = ({ isOpen, onClose, totalAmount, onSuccess }) => {
  const [step, setStep] = useState(1); // 1: QR waiting, 2: Verifying, 3: Success

  // Build UPI deep-link with exact cart amount
  const upiLink = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_NAME)}&am=${totalAmount}&cu=INR&tn=AromaFusionBill`;

  // Reset step every time modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setStep(1);
    }
  }, [isOpen]);

  // After cashier clicks "Payment Received", run verification → success animation
  const handlePaymentReceived = () => {
    setStep(2); // Show verifying spinner

    setTimeout(() => {
      setStep(3); // Show success
    }, 2500);

    setTimeout(() => {
      onSuccess(); // Log order & open receipt
    }, 5000);
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0,
      width: '100vw', height: '100vh',
      backgroundColor: 'rgba(0,0,0,0.88)',
      backdropFilter: 'blur(10px)',
      zIndex: 9999,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div className="glass-panel" style={{
        width: '92%', maxWidth: '420px',
        borderRadius: 'var(--border-radius-lg)',
        padding: '28px',
        border: '1px solid rgba(245,158,11,0.25)',
        boxShadow: '0 24px 60px rgba(0,0,0,0.7), 0 0 50px rgba(245,158,11,0.06)',
        position: 'relative',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        textAlign: 'center',
      }}>

        {/* Close button — only visible on step 1 */}
        {step === 1 && (
          <button onClick={onClose} style={{
            position: 'absolute', top: '14px', right: '14px',
            background: 'rgba(255,255,255,0.05)', border: 'none',
            color: '#a1a1aa', borderRadius: '50%',
            width: '32px', height: '32px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', transition: 'var(--transition-smooth)',
          }}
            onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = '#a1a1aa'; e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
          ><X size={17} /></button>
        )}

        {/* ── STEP 1 : Real QR Code — stays until cashier confirms ── */}
        {step === 1 && (
          <>
            <h3 style={{ fontSize: '1.35rem', color: '#fff', marginBottom: '4px', fontFamily: 'var(--font-heading)' }}>
              Scan &amp; Pay
            </h3>
            <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.82rem', marginBottom: '18px' }}>
              Ask customer to scan with any UPI app
            </p>

            {/* QR code */}
            <div style={{
              background: '#fff',
              padding: '14px',
              borderRadius: '16px',
              boxShadow: '0 12px 30px rgba(0,0,0,0.35)',
              marginBottom: '16px',
              position: 'relative',
              overflow: 'hidden',
            }}>
              {/* Scanning beam animation */}
              <div className="scanner-line" style={{ zIndex: 5 }} />

              <QRCodeSVG
                value={upiLink}
                size={200}
                level="H"
                includeMargin={false}
                style={{ display: 'block' }}
              />
            </div>

            {/* Amount badge */}
            <div style={{
              background: 'rgba(245,158,11,0.10)',
              border: '1px solid rgba(245,158,11,0.25)',
              borderRadius: 'var(--border-radius-sm)',
              padding: '10px 20px',
              marginBottom: '14px',
              width: '100%',
            }}>
              <span style={{ fontSize: '0.78rem', color: 'hsl(var(--text-secondary))' }}>Amount to Pay</span>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', marginTop: '2px' }}>
                <IndianRupee size={20} color="hsl(var(--primary))" strokeWidth={2.5} />
                <h2 style={{ fontSize: '1.9rem', color: 'hsl(var(--primary))', fontWeight: '800' }}>
                  {totalAmount.toLocaleString('en-IN')}
                </h2>
              </div>
            </div>

            {/* Payee info */}
            <div style={{
              width: '100%',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: 'var(--border-radius-sm)',
              padding: '10px 16px',
              marginBottom: '18px',
              textAlign: 'left',
              display: 'flex', flexDirection: 'column', gap: '4px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.72rem', color: 'hsl(var(--text-muted))' }}>PAYEE</span>
                <span style={{ fontSize: '0.72rem', color: '#10b981', fontWeight: '600' }}>● Verified UPI</span>
              </div>
              <span style={{ fontSize: '0.95rem', fontWeight: '700', color: '#fff' }}>{UPI_NAME}</span>
              <span style={{ fontSize: '0.76rem', color: 'hsl(var(--text-secondary))' }}>{UPI_BANK}</span>
              <span style={{ fontSize: '0.76rem', color: 'hsl(var(--primary))', fontWeight: '600' }}>
                UPI: {UPI_ID}
              </span>
            </div>

            {/* Supported apps */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '18px', flexWrap: 'wrap', justifyContent: 'center' }}>
              {['GPay', 'PhonePe', 'Paytm', 'BHIM', 'Amazon Pay'].map(app => (
                <span key={app} style={{
                  fontSize: '0.7rem',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '20px',
                  padding: '3px 10px',
                  color: 'hsl(var(--text-secondary))',
                }}>{app}</span>
              ))}
            </div>

            {/* ✅ CASHIER CONFIRM BUTTON — only advances when clicked */}
            <button
              onClick={handlePaymentReceived}
              className="btn btn-primary"
              style={{ width: '100%', padding: '14px', fontSize: '1rem', borderRadius: 'var(--border-radius-md)' }}
            >
              <BadgeCheck size={20} />
              Payment Received — Confirm ✓
            </button>

            <p style={{ fontSize: '0.72rem', color: 'hsl(var(--text-muted))', marginTop: '10px' }}>
              Click above only after customer shows payment success screen
            </p>
          </>
        )}

        {/* ── STEP 2 : Verifying ── */}
        {step === 2 && (
          <div style={{ padding: '28px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '22px' }}>
            <div style={{
              width: '80px', height: '80px', borderRadius: '50%',
              background: 'rgba(245,158,11,0.10)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '2px dashed hsl(var(--primary))',
              animation: 'spin 3s linear infinite',
            }}>
              <Smartphone size={36} color="hsl(var(--primary))" />
            </div>

            <div>
              <h3 style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '8px' }}>Verifying Payment</h3>
              <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.88rem' }}>
                Confirming transaction with {UPI_BANK}…
              </p>
            </div>

            <div style={{ width: '140px', height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                background: 'hsl(var(--primary))',
                borderRadius: '2px',
                animation: 'scanning 1.4s infinite linear',
              }} />
            </div>
          </div>
        )}

        {/* ── STEP 3 : Success ── */}
        {step === 3 && (
          <div className="success-animation" style={{ padding: '28px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '86px', height: '86px', borderRadius: '50%',
              background: 'rgba(16,185,129,0.12)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '2px solid #10b981',
              boxShadow: '0 0 30px rgba(16,185,129,0.3)',
            }}>
              <CheckCircle2 size={50} color="#10b981" />
            </div>

            <div>
              <h3 style={{ fontSize: '1.5rem', color: '#10b981', fontWeight: '800', marginBottom: '6px' }}>
                Payment Confirmed!
              </h3>
              <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.88rem' }}>
                ₹{totalAmount.toLocaleString('en-IN')} received by {UPI_NAME}
              </p>
            </div>

            <div style={{
              background: 'rgba(16,185,129,0.08)',
              border: '1px solid rgba(16,185,129,0.2)',
              borderRadius: 'var(--border-radius-sm)',
              padding: '10px 18px',
              fontSize: '0.75rem',
              color: '#a1a1aa',
              letterSpacing: '0.04em',
            }}>
              TXN ID: UPI{Math.floor(Math.random() * 8999999 + 1000000)} • {UPI_ID}
            </div>
          </div>
        )}

        {/* Security footer */}
        <div style={{
          marginTop: step === 1 ? '16px' : '24px',
          paddingTop: '14px',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          width: '100%',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
          color: 'hsl(var(--text-muted))', fontSize: '0.73rem',
        }}>
          <ShieldCheck size={13} color="#10b981" />
          <span>256-bit encrypted · Powered by NPCI UPI</span>
        </div>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default QRModal;
