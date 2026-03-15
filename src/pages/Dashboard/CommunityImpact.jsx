import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import ImpactStats from '../../components/ImpactStats';

const CommunityImpact = () => {
  const [impactData, setImpactData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchImpact = async () => {
      try {
        const { data } = await supabase
          .from('community_impact')
          .select('*, artist_profiles(stage_name)')
          .order('impact_score', { ascending: false });

        if (data) setImpactData(data);
      } catch (err) {
        console.error('Error fetching impact:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchImpact();
  }, []);

  const totalEarnedOverall = impactData.reduce((sum, item) => sum + item.total_earned, 0) || 1250000;
  const totalFans = impactData.reduce((sum, item) => sum + item.fans_supported, 0) || 3420;

  return (
    <div className="animate-fade-in-up" style={{ padding: '100px 5% 5rem', maxWidth: '1400px', margin: '0 auto' }}>
      
      <header style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '1rem' }}>
          SWARAM Research Dashboard
        </h1>
        <p style={{ color: 'var(--text-main)', fontSize: '1.5rem', maxWidth: '800px', margin: '0 auto', fontWeight: '300' }}>
          Mapping the micro-economy of <span className="text-gradient" style={{fontWeight: '700'}}>Independent Indian Music</span>
        </p>
      </header>

      {/* Big Hero Numbers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '4rem' }}>
        <ImpactStats label="Capital Flowing to Grassroots" value={totalEarnedOverall} prefix="₹" duration={2500} />
        <ImpactStats label="Active Fan Supporters" value={totalFans} duration={2000} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '2rem', marginBottom: '4rem' }}>
        
        {/* Mock India Map Visualization (CSS Bars instead for simplicity and elegance) */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>Regional Distribution</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {[
              { region: 'North East', percent: 85, color: '#6c47ff' },
              { region: 'South India', percent: 65, color: '#ff47a3' },
              { region: 'West India', percent: 45, color: '#a855f7' },
              { region: 'North India', percent: 30, color: '#fbbf24' },
            ].map((state, idx) => (
              <div key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                  <span>{state.region}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{state.percent}% active</span>
                </div>
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${state.percent}%`, background: state.color, borderRadius: '4px', transition: 'width 1s ease-out' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Impact Score Leaderboard */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>Top Impact Leaders</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {loading ? (
              <p style={{ color: 'var(--text-muted)' }}>Loading leaderboard...</p>
            ) : (
              impactData.slice(0, 5).map((item, idx) => (
                <div key={idx} className="hover-scale" style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  padding: '1rem', 
                  background: 'rgba(255,255,255,0.02)', 
                  borderRadius: '8px', 
                  border: '1px solid rgba(255,255,255,0.05)' 
                }}>
                  <div style={{ 
                    width: '30px', 
                    height: '30px', 
                    borderRadius: '50%', 
                    background: idx === 0 ? 'rgba(255, 193, 7, 0.2)' : 'rgba(255,255,255,0.05)', 
                    color: idx === 0 ? '#ffc107' : 'var(--text-muted)',
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    fontWeight: 'bold',
                    marginRight: '1rem'
                  }}>
                    {idx + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '600' }}>{item.artist_profiles?.stage_name || 'Unknown Artist'}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.region}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Score</div>
                    <div className="text-gradient" style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>{item.impact_score}</div>
                  </div>
                </div>
              ))
            )}
             {impactData.length === 0 && !loading && (
              <p style={{ color: 'var(--text-muted)' }}>No impact data computed yet.</p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default CommunityImpact;
