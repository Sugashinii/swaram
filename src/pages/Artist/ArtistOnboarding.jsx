import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

const ArtistOnboarding = () => {
  const { user, signInWithOtp } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(user ? 2 : 1);
  const [loading, setLoading] = useState(false);
  
  // Step 1: Auth
  const [email, setEmail] = useState('');
  const [authMsg, setAuthMsg] = useState('');

  // Step 2 & 3: Profile
  const [formData, setFormData] = useState({
    stage_name: '',
    bio: '',
    location: '',
    language: '',
    genre: '',
    spotify_url: '',
    youtube_url: '',
    instagram_url: '',
    is_independent: true
  });

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithOtp(email);
      setAuthMsg('Check your email for the magic link!');
    } catch (err) {
      setAuthMsg(err.message || 'Error sending link');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmitProfile = async (e) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      // Create user record if not exists (usually handled by auth, but we need location/language)
      await supabase.from('users').upsert({
        id: user.id,
        email: user.email,
        role: 'artist',
        location: formData.location,
        language: formData.language,
        bio: formData.bio
      });

      // Create artist profile
      const { error } = await supabase.from('artist_profiles').upsert({
        user_id: user.id,
        stage_name: formData.stage_name,
        genre: formData.genre.split(',').map(g => g.trim()),
        region: formData.location,
        spotify_url: formData.spotify_url,
        youtube_url: formData.youtube_url,
        instagram_url: formData.instagram_url,
        is_independent: formData.is_independent,
        is_grassroots: formData.is_independent, // Simple proxy for now
        community_score: 0,
        verified: false
      });

      if (error) throw error;
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      alert('Error saving profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '100px 5% 5rem' }}>
      
      <div className="glass-panel animate-fade-in-up" style={{ width: '100%', maxWidth: '600px', padding: '3rem', position: 'relative' }}>
        
        {/* Progress Bar */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '16px 16px 0 0', overflow: 'hidden' }}>
          <div style={{ 
            height: '100%', 
            width: `${(step / 3) * 100}%`, 
            background: 'var(--primary)', 
            transition: 'width 0.4s ease' 
          }} />
        </div>

        {step === 1 && !user && (
          <div style={{ animation: 'fadeInUp 0.4s ease' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Welcome to <span className="text-gradient">SWARAM</span></h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
              Enter your email to sign in or create an artist account. We'll send you a magic link.
            </p>
            
            <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input 
                type="email" 
                placeholder="artist@example.com" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                style={{ width: '100%', padding: '1rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px', fontSize: '1.1rem' }}
              />
              <button type="submit" disabled={loading} className="btn-primary hover-scale" style={{ padding: '1rem', fontSize: '1.1rem' }}>
                {loading ? 'Sending...' : 'Send Magic Link'}
              </button>
              {authMsg && <p style={{ color: 'var(--primary)', textAlign: 'center', marginTop: '1rem' }}>{authMsg}</p>}
            </form>
          </div>
        )}

        {step === 2 && user && (
          <div style={{ animation: 'fadeInUp 0.4s ease' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Basic Info</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
              Tell fans who you are and where you're from.
            </p>

            <form onSubmit={(e) => { e.preventDefault(); setStep(3); }} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Stage Name *</label>
                <input type="text" name="stage_name" value={formData.stage_name} onChange={handleChange} required style={{ width: '100%', padding: '0.8rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px' }} />
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>City/Region *</label>
                  <input type="text" name="location" placeholder="e.g. Shillong" value={formData.location} onChange={handleChange} required style={{ width: '100%', padding: '0.8rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Primary Language</label>
                  <input type="text" name="language" placeholder="e.g. Khasi" value={formData.language} onChange={handleChange} style={{ width: '100%', padding: '0.8rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px' }} />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Short Bio</label>
                <textarea name="bio" rows="3" value={formData.bio} onChange={handleChange} style={{ width: '100%', padding: '0.8rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px', resize: 'none' }} />
              </div>

              <button type="submit" className="btn-primary hover-scale" style={{ padding: '1rem', marginTop: '1rem' }}>
                Next Step →
              </button>
            </form>
          </div>
        )}

        {step === 3 && user && (
          <div style={{ animation: 'fadeInUp 0.4s ease' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Music & Socials</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
              Connect your audience to your existing platforms.
            </p>

            <form onSubmit={handleSubmitProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Genres (comma separated) *</label>
                <input type="text" name="genre" placeholder="Folk, Indie Rock" value={formData.genre} onChange={handleChange} required style={{ width: '100%', padding: '0.8rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px' }} />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Spotify URL</label>
                <input type="url" name="spotify_url" value={formData.spotify_url} onChange={handleChange} style={{ width: '100%', padding: '0.8rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>YouTube URL</label>
                <input type="url" name="youtube_url" value={formData.youtube_url} onChange={handleChange} style={{ width: '100%', padding: '0.8rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px' }} />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', cursor: 'pointer', marginTop: '0.5rem' }}>
                <input type="checkbox" name="is_independent" checked={formData.is_independent} onChange={handleChange} style={{ width: '20px', height: '20px', accentColor: 'var(--primary)' }} />
                <span>I confirm I am an independent/grassroots artist</span>
              </label>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" onClick={() => setStep(2)} style={{ padding: '1rem', flex: 1, background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} className="hover-scale">
                  ← Back
                </button>
                <button type="submit" disabled={loading} className="btn-primary hover-scale" style={{ padding: '1rem', flex: 2 }}>
                  {loading ? 'Saving...' : 'Complete Profile'}
                </button>
              </div>

            </form>
          </div>
        )}

      </div>
    </div>
  );
};

export default ArtistOnboarding;
