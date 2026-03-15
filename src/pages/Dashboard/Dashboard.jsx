import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/onboarding');
      return;
    }

    const checkProfile = async () => {
      try {
        const { data } = await supabase
          .from('artist_profiles')
          .select('*')
          .eq('user_id', user.id)
          .single();
        
        if (data) {
          setProfile(data);
        } else {
          // No profile, force to onboarding
          navigate('/onboarding');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    checkProfile();
  }, [user, navigate]);

  if (loading) return <div style={{ padding: '100px 5%', textAlign: 'center' }}>Loading dashboard...</div>;
  if (!profile) return null; // Will redirect

  return (
    <div className="animate-fade-in-up" style={{ padding: '100px 5% 5rem', maxWidth: '1200px', margin: '0 auto' }}>
      
      <header style={{ marginBottom: '4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Welcome back, <span className="text-gradient">{profile.stage_name}</span></h1>
          <p style={{ color: 'var(--text-muted)' }}>Here is an overview of your independent music business.</p>
        </div>
        <button onClick={signOut} className="hover-scale" style={{ padding: '0.8rem 1.5rem', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}>
          Sign Out
        </button>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
        
        {/* Public Profile Link */}
        <Link to={`/artist/${profile.id}`} className="glass-panel hover-scale" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'rgba(108, 71, 255, 0.2)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
            </div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Public Profile</h2>
            <p style={{ color: 'var(--text-muted)' }}>View how fans see your artist page and tip modal.</p>
          </div>
          <div style={{ color: 'var(--primary)', fontWeight: '600', marginTop: '2rem' }}>View Profile →</div>
        </Link>

        {/* Revenue Tracker */}
        <Link to="/revenue" className="glass-panel hover-scale" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'rgba(255, 71, 163, 0.2)', color: '#ff47a3', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z"/></svg>
            </div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Revenue Tracker</h2>
            <p style={{ color: 'var(--text-muted)' }}>Manage your streaming and tipping income.</p>
          </div>
          <div style={{ color: '#ff47a3', fontWeight: '600', marginTop: '2rem' }}>Track Revenue →</div>
        </Link>
        
        {/* Community Score */}
        <div className="glass-panel" style={{ padding: '2rem', border: '1px solid rgba(108, 71, 255, 0.3)', background: 'linear-gradient(135deg, rgba(20,20,20,0.8) 0%, rgba(108,71,255,0.1) 100%)' }}>
           <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'rgba(255, 71, 163, 0.2)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
            </div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Community Score</h2>
            <div className="text-gradient" style={{ fontSize: '3rem', fontWeight: '800', lineHeight: 1, margin: '1rem 0' }}>
              {profile.community_score || 0}
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Keep releasing music and connecting with fans to grow your grassroots footprint.</p>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;
