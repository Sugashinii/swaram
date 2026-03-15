import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const TipModal = ({ artist, isOpen, onClose }) => {
  const { user } = useAuth();
  const [amount, setAmount] = useState(50);
  const [customAmount, setCustomAmount] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const amounts = [10, 50, 100, 500];

  const handleTip = async () => {
    setIsSubmitting(true);
    setError('');
    
    // Validate amount
    const finalAmount = customAmount ? parseFloat(customAmount) : amount;
    if (!finalAmount || finalAmount <= 0) {
      setError('Please select a valid tip amount.');
      setIsSubmitting(false);
      return;
    }

    try {
      const { error: tipError } = await supabase
        .from('fan_tips')
        .insert({
          fan_id: user?.id || null, // Allow anonymous tips if needed, or enforce login
          artist_id: artist.id,
          amount: finalAmount,
          message,
          status: 'completed' // Placeholder for real payment gateway (Razorpay)
        });

      if (tipError) throw tipError;

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 3000);

    } catch (err) {
      console.error(err);
      setError('Failed to process tip. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const overlayStyle = {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
  };

  const modalStyle = {
    width: '100%',
    maxWidth: '450px',
    padding: '2rem',
    position: 'relative',
    animation: 'fadeInUp 0.3s ease forwards',
  };

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div className="glass-panel" style={modalStyle} onClick={e => e.stopPropagation()}>
        
        <button 
          onClick={onClose}
          style={{ position: 'absolute', top: '1rem', right: '1.5rem', background: 'transparent', color: 'var(--text-muted)', fontSize: '1.5rem' }}
        >
          &times;
        </button>

        {success ? (
          <div style={{ textAlign: 'center', padding: '2rem 0' }}>
            <div style={{ fontSize: '3rem', color: 'var(--success)', marginBottom: '1rem' }}>🎉</div>
            <h2 style={{ marginBottom: '0.5rem' }}>Tip Sent!</h2>
            <p style={{ color: 'var(--text-muted)' }}>Thank you for supporting {artist.stage_name}.</p>
          </div>
        ) : (
          <>
            <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
              Support <span className="text-gradient">{artist.stage_name}</span>
            </h2>

            {error && <p style={{ color: '#ef4444', marginBottom: '1rem', textAlign: 'center' }}>{error}</p>}

            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
              {amounts.map(amt => (
                <button
                  key={amt}
                  onClick={() => { setAmount(amt); setCustomAmount(''); }}
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: amount === amt && !customAmount ? '2px solid var(--primary)' : '1px solid rgba(255,255,255,0.1)',
                    background: amount === amt && !customAmount ? 'rgba(108, 71, 255, 0.2)' : 'rgba(255,255,255,0.05)',
                    color: 'white',
                    fontWeight: '600',
                  }}
                >
                  ₹{amt}
                </button>
              ))}
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <input
                type="number"
                placeholder="Custom Amount (₹)"
                value={customAmount}
                onChange={(e) => {
                  setCustomAmount(e.target.value);
                  if (e.target.value) setAmount(null);
                }}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: customAmount ? '2px solid var(--primary)' : '1px solid rgba(255,255,255,0.1)',
                  background: 'rgba(255,255,255,0.05)',
                  color: 'white',
                  outline: 'none',
                }}
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <textarea
                placeholder="Send a message with your support (optional)"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: 'rgba(255,255,255,0.05)',
                  color: 'white',
                  outline: 'none',
                  resize: 'none',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            <button
              onClick={handleTip}
              disabled={isSubmitting}
              className="btn-primary hover-scale"
              style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }}
            >
              {isSubmitting ? 'Processing...' : `Send ₹${customAmount || amount}`}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default TipModal;
