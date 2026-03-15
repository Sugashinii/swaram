import React from 'react';
import { Link } from 'react-router-dom';

const ArtistCard = ({ artist, onTipClick }) => {
  return (
    <div className="glass-panel hover-scale" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <img 
          src={artist.avatar_url || 'https://via.placeholder.com/80'} 
          alt={artist.stage_name}
          style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            objectFit: 'cover',
            border: '2px solid var(--primary)',
            boxShadow: '0 0 15px rgba(108, 71, 255, 0.4)'
          }}
        />
        <div>
          <h3 style={{ fontSize: '1.3rem', marginBottom: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Link to={`/artist/${artist.id}`} className="hover-scale" style={{ display: 'inline-block' }}>
              {artist.stage_name}
            </Link>
            {artist.verified && (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="var(--primary)" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
            )}
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {artist.region}, {artist.state}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {artist.genre && artist.genre.slice(0, 3).map((g, idx) => (
          <span 
            key={idx}
            style={{
              fontSize: '0.75rem',
              padding: '0.25rem 0.6rem',
              background: 'rgba(255, 71, 163, 0.15)',
              color: 'var(--accent)',
              borderRadius: '20px',
              fontWeight: '500'
            }}
          >
            {g}
          </span>
        ))}
      </div>

      <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Community Score</span>
          <span style={{ fontWeight: 'bold', color: 'var(--text-main)', fontSize: '1.1rem' }}>
            {artist.community_score || 0}
          </span>
        </div>
        <button 
          onClick={() => onTipClick(artist)}
          className="btn-primary hover-scale"
          style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
        >
          Support
        </button>
      </div>
    </div>
  );
};

export default ArtistCard;
