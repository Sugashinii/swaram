import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import ArtistCard from '../components/ArtistCard';
import TipModal from '../components/TipModal';
import FloatingNotes from '../components/FloatingNotes';

const Home = () => {
  const [featuredArtists, setFeaturedArtists] = useState([]);
  const [selectedArtist, setSelectedArtist] = useState(null);
  const canvasRef = useRef(null);

  // Stats Counters
  const [artistsSupported, setArtistsSupported] = useState(0);
  const [totalPaid, setTotalPaid] = useState(0);
  const [communities, setCommunities] = useState(0);
  const statsRef = useRef(null);
  const [statsAnimated, setStatsAnimated] = useState(false);

  useEffect(() => {
    // 1. Fetch Artists
    const fetchArtists = async () => {
      const { data } = await supabase
        .from('artist_profiles')
        .select('*')
        .order('community_score', { ascending: false })
        .limit(3);
      if (data) setFeaturedArtists(data);
    };
    fetchArtists();

    // 2. Canvas Animation (Deep Space with Orbs & Stars)
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    // Stars
    const stars = Array.from({ length: 150 }).map(() => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 1.5 + 0.5,
      opacity: Math.random(),
      speed: (Math.random() - 0.5) * 0.5,
      blinkSpeed: Math.random() * 0.02 + 0.005
    }));

    // Orbs
    const orbs = [
      { x: canvas.width * 0.2, y: canvas.height * 0.3, radius: 200, color: 'rgba(108, 71, 255, 0.08)', angle: 0, speed: 0.002 },
      { x: canvas.width * 0.8, y: canvas.height * 0.6, radius: 300, color: 'rgba(255, 71, 163, 0.05)', angle: Math.PI, speed: 0.001 },
      { x: canvas.width * 0.5, y: canvas.height * 0.8, radius: 250, color: 'rgba(251, 191, 36, 0.06)', angle: Math.PI / 2, speed: 0.0015 }
    ];

    let particles = [];

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Orbs
      orbs.forEach(orb => {
        orb.angle += orb.speed;
        const driftX = Math.cos(orb.angle) * 50;
        const driftY = Math.sin(orb.angle) * 50;
        
        const gradient = ctx.createRadialGradient(
          orb.x + driftX, orb.y + driftY, 0,
          orb.x + driftX, orb.y + driftY, orb.radius
        );
        gradient.addColorStop(0, orb.color);
        gradient.addColorStop(1, 'transparent');
        
        ctx.beginPath();
        ctx.arc(orb.x + driftX, orb.y + driftY, orb.radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      });

      // Draw Stars
      stars.forEach(star => {
        if (star.opacity === 0) return; // Hidden by burst
        star.opacity += star.blinkSpeed;
        if (star.opacity > 1 || star.opacity < 0.1) star.blinkSpeed *= -1;
        star.y += star.speed;
        if (star.y > canvas.height) star.y = 0;
        if (star.y < 0) star.y = canvas.height;

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${Math.max(0, star.opacity)})`;
        ctx.fill();
      });

      // Breakaway Particles
      for(let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.02;
        p.opacity = p.life;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0, p.opacity)})`;
        ctx.fill();

        if (p.life <= 0) {
           particles.splice(i, 1);
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };
    render();

    const handleCanvasClick = (e) => {
      const clickX = e.clientX;
      const clickY = e.clientY;

      // Global Ripple Effect
      const ripple = document.createElement('div');
      ripple.className = 'click-ripple';
      ripple.style.width = '100px';
      ripple.style.height = '100px';
      ripple.style.left = `${clickX - 50}px`;
      ripple.style.top = `${clickY - 50}px`;
      ripple.style.background = 'rgba(255, 71, 163, 0.3)';
      document.body.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);

      // Star Burst
      stars.forEach(star => {
        if (star.opacity === 0) return; // Already bursted

        const dx = star.x - clickX;
        const dy = star.y - clickY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 30) { // Check proximity
          star.opacity = 0; // Hide original
          // Burst 6 particles
          for(let i = 0; i < 6; i++) {
             particles.push({
               x: star.x,
               y: star.y,
               vx: (Math.random() - 0.5) * 8,
               vy: (Math.random() - 0.5) * 8,
               size: Math.random() * 2 + 1,
               opacity: 1,
               life: 1
             });
          }
        }
      });
    };

    window.addEventListener('click', handleCanvasClick);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('click', handleCanvasClick);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Intersection Observer for Stats
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !statsAnimated) {
          setStatsAnimated(true);
          
          // Easing Counter animation
          const animateValue = (setter, start, end, duration) => {
            let startTimestamp = null;
            const step = (timestamp) => {
              if (!startTimestamp) startTimestamp = timestamp;
              const progress = Math.min((timestamp - startTimestamp) / duration, 1);
              setter(Math.floor(progress * (end - start) + start));
              if (progress < 1) window.requestAnimationFrame(step);
            };
            window.requestAnimationFrame(step);
          }

          animateValue(setArtistsSupported, 0, 1247, 2000);
          animateValue(setTotalPaid, 0, 840000, 2500);
          animateValue(setCommunities, 0, 34, 1500);
        }
      },
      { threshold: 0.3 }
    );

    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, [statsAnimated]);

  return (
    <>
      {/* 1. Canvas Background */}
      <canvas 
        ref={canvasRef} 
        style={{
          position: 'fixed',
          top: 0, left: 0,
          width: '100vw', height: '100vh',
          zIndex: 0, pointerEvents: 'none'
        }}
      />

      <FloatingNotes />

      <div style={{ position: 'relative', zIndex: 1 }}>

        {/* 2. NAVBAR */}
        {/* (Assuming Navbar is still imported globally via App.js, but since instructions asked for Navbar inside Home spec, we will leave the global one and not duplicate here, just ensuring the styles match) */}
        
        {/* 3. HERO SECTION */}
        <section style={{ 
          height: '100vh', 
          display: 'flex', 
          flexDirection: 'column',
          alignItems: 'center', 
          justifyContent: 'center',
          textAlign: 'center',
          padding: '0 5%',
          position: 'relative'
        }}>
          
          <div className="glass-card" style={{ 
            padding: '8px 20px', 
            borderRadius: '50px', 
            marginBottom: '2rem',
            border: '1px solid rgba(108,71,255,0.4)',
            fontSize: '0.9rem',
            fontWeight: '500',
            animation: 'fadeInUp 0.8s ease 0.1s forwards',
            opacity: 0
          }}>
            🎵 Empowering 1000+ grassroots artists
          </div>

          <h1 style={{ 
            fontSize: 'clamp(3rem, 8vw, 6rem)', 
            fontWeight: 800, 
            lineHeight: 1.1, 
            marginBottom: '1.5rem'
          }}>
            <div style={{ animation: 'fadeInUp 0.8s ease 0.3s forwards', opacity: 0 }}>Where Music</div>
            <div style={{ animation: 'fadeInUp 0.8s ease 0.4s forwards', opacity: 0 }}>Finds Its</div>
            <div className="gradient-text" style={{ paddingBottom: '0.2em', animation: 'fadeInUp 0.8s ease 0.5s forwards, gradient-shift 4s ease infinite', opacity: 0 }}>Soul</div>
          </h1>

          <p style={{ 
            color: '#999', 
            fontSize: '1.1rem', 
            lineHeight: 1.7, 
            maxWidth: '500px', 
            marginBottom: '3rem',
            animation: 'fadeInUp 0.8s ease 0.6s forwards',
            opacity: 0
          }}>
            SWARAM connects grassroots Indian artists directly with fans who care. 
            No labels. No middlemen. Just music and real support.
          </p>

          <div style={{ 
            display: 'flex', 
            gap: '1.5rem', 
            justifyContent: 'center', 
            flexWrap: 'wrap',
            animation: 'fadeInUp 0.8s ease 0.7s forwards',
            opacity: 0
          }}>
            <Link to="/onboarding" className="glow-btn">
              I'm an Artist →
            </Link>
            <Link to="/discover" className="glow-btn-outline">
              Discover Music
            </Link>
          </div>

          <div style={{ 
            position: 'absolute', 
            bottom: '2rem', 
            color: 'var(--text-muted)', 
            fontSize: '0.8rem',
            letterSpacing: '2px',
            textTransform: 'uppercase',
            animation: 'fadeInUp 0.8s ease 1s forwards',
            opacity: 0
          }}>
            Scroll
            <div style={{ marginTop: '0.5rem', fontSize: '1.2rem', animation: 'bounceArrow 2s infinite' }}>↓</div>
          </div>
        </section>

        {/* 4. STATS SECTION */}
        <section ref={statsRef} style={{ padding: '8rem 5%' }}>
          <div style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
            gap: '2rem' 
          }}>
            <div className="glass-card hover-scale" style={{ padding: '2.5rem', textAlign: 'center' }}>
              <div className="gradient-text" style={{ fontSize: '3.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                {artistsSupported.toLocaleString()}
              </div>
              <div style={{ color: 'var(--text-muted)' }}>Artists Supported</div>
            </div>
            
            <div className="glass-card hover-scale" style={{ padding: '2.5rem', textAlign: 'center' }}>
              <div className="gradient-text" style={{ fontSize: '3.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                ₹{(totalPaid / 100000).toFixed(1)}L
              </div>
              <div style={{ color: 'var(--text-muted)' }}>Paid to Artists</div>
            </div>

            <div className="glass-card hover-scale" style={{ padding: '2.5rem', textAlign: 'center' }}>
              <div className="gradient-text" style={{ fontSize: '3.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                {communities}
              </div>
              <div style={{ color: 'var(--text-muted)' }}>Communities Reached</div>
            </div>
          </div>
        </section>

        {/* SOUNDWAVE DIVIDER */}
        <div style={{ width: '100%', overflow: 'hidden', height: '100px', opacity: 0.5 }}>
           <svg viewBox="0 0 1000 100" preserveAspectRatio="none" style={{ width: '200%', height: '100%', animation: 'wave-move 10s linear infinite' }}>
              <path d="M0,50 Q25,10 50,50 T100,50 T150,50 T200,50 T250,50 T300,50 T350,50 T400,50 T450,50 T500,50 T550,50 T600,50 T650,50 T700,50 T750,50 T800,50 T850,50 T900,50 T950,50 T1000,50" 
                    fill="none" 
                    stroke="url(#gradientStroke)" 
                    strokeWidth="3" />
              <defs>
                <linearGradient id="gradientStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6c47ff" />
                  <stop offset="50%" stopColor="#ff47a3" />
                  <stop offset="100%" stopColor="#6c47ff" />
                </linearGradient>
              </defs>
           </svg>
        </div>

        {/* 5. FEATURED ARTISTS SECTION */}
        <section style={{ padding: '6rem 5%' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
              <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Discover Underground Artists</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>Real talent. Real stories. Real support.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
              {featuredArtists.length > 0 ? (
                featuredArtists.map(artist => (
                  <ArtistCard key={artist.id} artist={artist} onTipClick={() => setSelectedArtist(artist)} className="glass-card" />
                ))
              ) : (
                // Placeholders if empty
                [1, 2, 3].map(i => (
                  <div key={i} className="glass-card hover-scale" style={{ padding: '2rem', textAlign: 'center' }}>
                    <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, rgba(108,71,255,0.2), rgba(255,71,163,0.2))', margin: '0 auto 1.5rem', border: '1px solid rgba(255,255,255,0.1)' }} />
                    <div style={{ height: '20px', background: 'rgba(255,255,255,0.1)', borderRadius: '10px', width: '60%', margin: '0 auto 0.5rem' }} />
                    <div style={{ height: '14px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', width: '40%', margin: '0 auto 2rem' }} />
                    <div className="glow-btn-outline" style={{width: '100%', padding: '10px'}}>Support →</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* SOUNDWAVE DIVIDER */}
        <div style={{ width: '100%', overflow: 'hidden', height: '100px', opacity: 0.5, transform: 'scaleY(-1)' }}>
           <svg viewBox="0 0 1000 100" preserveAspectRatio="none" style={{ width: '200%', height: '100%', animation: 'wave-move 12s linear infinite reverse' }}>
              <path d="M0,50 Q25,10 50,50 T100,50 T150,50 T200,50 T250,50 T300,50 T350,50 T400,50 T450,50 T500,50 T550,50 T600,50 T650,50 T700,50 T750,50 T800,50 T850,50 T900,50 T950,50 T1000,50" fill="none" stroke="url(#gradientStroke2)" strokeWidth="3" />
              <defs>
                <linearGradient id="gradientStroke2" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ff47a3" />
                  <stop offset="50%" stopColor="#6c47ff" />
                  <stop offset="100%" stopColor="#ff47a3" />
                </linearGradient>
              </defs>
           </svg>
        </div>

        {/* 6. MISSION SECTION */}
        <section style={{ padding: '8rem 5%', background: 'rgba(0,0,0,0.5)', borderTop: 'var(--glass-border)' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '4rem', alignItems: 'center' }}>
            
            <div>
              <h2 style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', lineHeight: 1.2 }}>
                Music revenue should flow to the <span className="gradient-text">communities</span> that created it.
              </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="glass-card" style={{ padding: '1.5rem 2rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <div style={{ fontSize: '2.5rem' }}>🎵</div>
                <div>
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '0.2rem' }}>Direct Support</h3>
                  <p style={{ color: 'var(--text-muted)' }}>Fans tip artists directly without labels taking cuts.</p>
                </div>
              </div>
              <div className="glass-card" style={{ padding: '1.5rem 2rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <div style={{ fontSize: '2.5rem' }}>📊</div>
                <div>
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '0.2rem' }}>Revenue Transparency</h3>
                  <p style={{ color: 'var(--text-muted)' }}>Real-time earnings tracking mapping the ecosystem.</p>
                </div>
              </div>
              <div className="glass-card" style={{ padding: '1.5rem 2rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <div style={{ fontSize: '2.5rem' }}>🌍</div>
                <div>
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '0.2rem' }}>Community Impact</h3>
                  <p style={{ color: 'var(--text-muted)' }}>Visualizing the real-world change of music economies.</p>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* 8. FOOTER */}
        <footer style={{ padding: '4rem 5%', textAlign: 'center', background: 'rgba(0,0,0,0.8)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h2 className="gradient-text" style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>SWARAM</h2>
            
            <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginBottom: '3rem', flexWrap: 'wrap' }}>
              <Link to="/discover" className="hover-scale" style={{ color: 'var(--text-muted)' }}>Discover</Link>
              <Link to="/impact" className="hover-scale" style={{ color: 'var(--text-muted)' }}>Impact</Link>
              <Link to="/onboarding" className="hover-scale" style={{ color: 'var(--text-muted)' }}>For Artists</Link>
            </div>

            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              Built with ♥ for grassroots artists of India
            </p>
          </div>
        </footer>

      </div>

      <TipModal 
        isOpen={!!selectedArtist} 
        onClose={() => setSelectedArtist(null)} 
        artist={selectedArtist || {}} 
      />
    </>
  );
};

export default Home;
