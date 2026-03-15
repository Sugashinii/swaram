import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import ArtistCard from '../../components/ArtistCard';
import TipModal from '../../components/TipModal';

const Discover = () => {
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [selectedArtist, setSelectedArtist] = useState(null);

  const genres = ['All', 'Folk', 'Classical', 'Hip Hop', 'Indie', 'Rock', 'Electronic'];

  useEffect(() => {
    const fetchDiscoveryData = async () => {
      try {
        setLoading(true);
        // Start simple query
        let query = supabase.from('artist_profiles').select('*').order('community_score', { ascending: false });
        
        if (filter !== 'All') {
          // Note: Assuming genre is stored as an array element. 
          // For simplicity in UI dev, we just fetch all and filter client side if array.
          // Or `.contains('genre', [filter])` if configured cleanly.
          // Simple client filter for now as array columns can be tricky without right type config
        }

        const { data } = await query;
        if (data) {
          if (filter !== 'All') {
            setArtists(data.filter(a => a.genre?.includes(filter)));
          } else {
            setArtists(data);
          }
        }
      } catch (err) {
        console.error('Error fetching discover data:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDiscoveryData();
  }, [filter]);

  return (
    <div className="animate-fade-in-up" style={{ padding: '100px 5% 5rem', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        
        <header style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <h1 style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', marginBottom: '1rem' }}>
            Discover <span className="text-gradient">Independent Voices</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
            Explore artists across India pushing the boundaries of grassroots music. 
          </p>
        </header>

        {/* Filters */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '4rem' }}>
          {genres.map(g => (
            <button
              key={g}
              onClick={() => setFilter(g)}
              className="hover-scale"
              style={{
                padding: '0.6rem 1.5rem',
                borderRadius: '30px',
                background: filter === g ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                color: filter === g ? 'white' : 'var(--text-muted)',
                border: filter === g ? 'none' : '1px solid rgba(255,255,255,0.1)',
                fontWeight: filter === g ? '600' : '400',
                transition: 'all 0.2s ease'
              }}
            >
              {g}
            </button>
          ))}
        </div>

        {/* AI Recommendations Header (Mock - we fetch all but styled uniquely) */}
        {filter === 'All' && artists.length > 0 && (
          <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="var(--accent)"><path d="M12 2l2.4 7.4h7.6l-6.1 4.5 2.3 7.3-6.2-4.6-6.2 4.6 2.3-7.3-6.1-4.5h7.6z"/></svg>
            <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Top Rated in Your Region</h2>
          </div>
        )}

        {/* Masonry-style Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Discovering artists...</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem' }}>
            {artists.map(artist => (
              <div key={artist.id} style={{ animation: 'fadeInUp 0.6s ease' }}>
                 <ArtistCard artist={artist} onTipClick={() => setSelectedArtist(artist)} />
              </div>
            ))}
            {artists.length === 0 && (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                No artists found for "{filter}". Try another genre!
              </div>
            )}
          </div>
         )}
         
      </div>

      <TipModal 
        isOpen={!!selectedArtist} 
        onClose={() => setSelectedArtist(null)} 
        artist={selectedArtist || {}} 
      />
    </div>
  );
};

export default Discover;
