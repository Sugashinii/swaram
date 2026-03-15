import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import SongCard from '../../components/SongCard';
import TipModal from '../../components/TipModal';
import { RevenuePieChart } from '../../components/RevenueChart';

const ArtistProfile = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [artist, setArtist] = useState(null);
  const [songs, setSongs] = useState([]);
  const [revenue, setRevenue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isTipOpen, setIsTipOpen] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        // Fetch Artist
        const { data: artistData, error: artistErr } = await supabase
          .from('artist_profiles')
          .select('*')
          .eq('id', id)
          .single();

        if (artistErr) throw artistErr;
        setArtist(artistData);

        // Fetch Songs
        const { data: songsData } = await supabase
          .from('songs')
          .select('*')
          .eq('artist_id', id)
          .order('play_count', { ascending: false });

        if (songsData) setSongs(songsData);

        // Fetch Revenue ONLY if this artist matches logged in user
        if (user && artistData.user_id === user.id) {
          const { data: revData } = await supabase
            .from('revenue_entries')
            .select('source, amount')
            .eq('artist_id', id);

          if (revData) {
            // Aggregate by source
            const aggregated = revData.reduce((acc, curr) => {
              acc[curr.source] = (acc[curr.source] || 0) + curr.amount;
              return acc;
            }, {});
            const chartData = Object.entries(aggregated).map(([name, value]) => ({ name, value }));
            setRevenue(chartData);
          }
        }
      } catch (err) {
        console.error('Error fetching profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [id, user]);

  if (loading) {
    return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>Loading artist...</div>;
  }

  if (!artist) {
    return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Artist not found.</div>;
  }

  const isOwner = user && artist.user_id === user.id;

  return (
    <div className="animate-fade-in-up" style={{ paddingBottom: '5rem' }}>
      
      {/* Hero Banner */}
      <div style={{
        height: '35vh',
        background: 'linear-gradient(180deg, rgba(108, 71, 255, 0.2) 0%, var(--bg-color) 100%)',
        position: 'relative',
        display: 'flex',
        alignItems: 'flex-end',
        padding: '0 5% 2rem',
        borderBottom: '1px solid rgba(255,255,255,0.05)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap', transform: 'translateY(40px)' }}>
          <img 
            src={artist.avatar_url || 'https://via.placeholder.com/150'} 
            alt={artist.stage_name}
            style={{
              width: '150px',
              height: '150px',
              borderRadius: '50%',
              border: '4px solid var(--bg-color)',
              boxShadow: '0 10px 30px rgba(108, 71, 255, 0.4)',
              objectFit: 'cover'
            }}
          />
          <div style={{ paddingBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
              <h1 style={{ fontSize: '3rem', margin: 0, lineHeight: 1 }}>{artist.stage_name}</h1>
              {artist.verified && (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="var(--primary)">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
              )}
            </div>
            
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginBottom: '1rem' }}>
              {artist.region}, {artist.state}
            </p>
            
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
              {artist.genre?.map((g, i) => (
                <span key={i} style={{
                  padding: '0.3rem 0.8rem',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '20px',
                  fontSize: '0.85rem'
                }}>
                  {g}
                </span>
              ))}
              {artist.is_grassroots && (
                 <span style={{
                  padding: '0.3rem 0.8rem',
                  background: 'rgba(16, 185, 129, 0.1)',
                  color: 'var(--success)',
                  border: '1px solid rgba(16, 185, 129, 0.2)',
                  borderRadius: '20px',
                  fontSize: '0.85rem',
                  fontWeight: '600'
                }}>
                  Grassroots Verified
                </span>
              )}
            </div>
            
            <button 
              onClick={() => setIsTipOpen(true)}
              className="btn-primary hover-scale"
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.5rem' }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
              Support Artist
            </button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1200px', margin: '6rem auto 0', padding: '0 5%', display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '3rem' }}>
        
        {/* Left Col: Songs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '1.5rem' }}>Top Songs</h2>
            {songs.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No songs released yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {songs.map(song => (
                  <SongCard key={song.id} song={song} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Stats / Owner Private Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Community Score */}
          <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Community Score</h3>
            <div style={{
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              border: '6px solid rgba(108, 71, 255, 0.2)',
              borderTopColor: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              animation: 'pulseGlow 4s infinite alternate'
            }}>
              <span className="text-gradient" style={{ fontSize: '2.5rem', fontWeight: '800' }}>
                {artist.community_score || 0}
              </span>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Based on tips and active listeners directly supporting the artist.
            </p>
          </div>

          {/* Social Links */}
          {(artist.spotify_url || artist.youtube_url || artist.instagram_url) && (
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--text-muted)' }}>Follow</h3>
              <div style={{ display: 'flex', gap: '1rem' }}>
                {artist.spotify_url && (
                   <a href={artist.spotify_url} target="_blank" rel="noreferrer" className="hover-scale" style={{ padding: '0.5rem 1rem', background: '#1DB954', color: 'white', borderRadius: '8px', fontSize: '0.9rem', fontWeight: '600' }}>Spotify</a>
                )}
                {artist.youtube_url && (
                   <a href={artist.youtube_url} target="_blank" rel="noreferrer" className="hover-scale" style={{ padding: '0.5rem 1rem', background: '#FF0000', color: 'white', borderRadius: '8px', fontSize: '0.9rem', fontWeight: '600' }}>YouTube</a>
                )}
                {artist.instagram_url && (
                   <a href={artist.instagram_url} target="_blank" rel="noreferrer" className="hover-scale" style={{ padding: '0.5rem 1rem', background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)', color: 'white', borderRadius: '8px', fontSize: '0.9rem', fontWeight: '600' }}>Instagram</a>
                )}
              </div>
            </div>
          )}

          {/* Private Revenue (Owner only) */}
          {isOwner && revenue.length > 0 && (
            <div style={{ animation: 'fadeInUp 0.5s ease' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
                Private View (You)
              </h3>
              <RevenuePieChart data={revenue} />
            </div>
          )}

        </div>
      </div>

      <TipModal 
        isOpen={isTipOpen} 
        onClose={() => setIsTipOpen(false)} 
        artist={artist} 
      />

    </div>
  );
};

export default ArtistProfile;
