import React from 'react';

const SongCard = ({ song }) => {
  return (
    <div className="glass-panel hover-scale" style={{ display: 'flex', alignItems: 'center', padding: '1rem', gap: '1rem' }}>
      <img 
        src={song.cover_url || 'https://via.placeholder.com/60'} 
        alt={song.title} 
        style={{ width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover' }}
      />
      <div style={{ flex: 1 }}>
        <h4 style={{ margin: '0 0 0.2rem 0', fontSize: '1.1rem' }}>{song.title}</h4>
        <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          <span>{song.language}</span>
          <span>•</span>
          <span>{song.genre}</span>
        </div>
      </div>
      
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>Plays</div>
        <div style={{ fontWeight: 'bold', color: 'var(--accent)' }}>
          {song.play_count ? song.play_count.toLocaleString() : 0}
        </div>
      </div>

      <button style={{ 
        background: 'rgba(255,255,255,0.1)', 
        border: 'none', 
        color: 'white', 
        width: '40px', 
        height: '40px', 
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: '1rem',
        cursor: 'pointer',
        transition: 'all 0.2s ease'
      }}
      onMouseOver={(e) => e.currentTarget.style.background = 'var(--primary)'}
      onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      </button>
    </div>
  );
};

export default SongCard;
