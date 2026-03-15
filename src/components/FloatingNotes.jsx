import React, { useEffect, useRef, useState } from 'react';
import '../index.css';

const facts = [
  "Sa is the root note 🎵",
  "Re brings emotion 💫",  
  "Ga is pure joy ✨",
  "Ma is the heart of music 💜",
  "Pa gives strength 🔥",
  "Dha is beauty 🌸",
  "Ni brings longing 🌙",
  "In Carnatic music there are 72 parent scales!",
  "Tamil music is 2000+ years old 🏺",
  "Hip Hop was born from community struggle 🎤"
];

const FloatingNotes = () => {
  const containerRef = useRef(null);
  const notesRef = useRef([]);
  const requestRef = useRef();
  const [popup, setPopup] = useState(null);

  useEffect(() => {
    const symbols = ['♩', '♪', '♫', '♬', '♭', '♮', '♯', '𝄞'];
    
    // Initialize notes physics state
    notesRef.current = Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      symbol: symbols[Math.floor(Math.random() * symbols.length)],
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      baseX: Math.random() * window.innerWidth,
      baseY: Math.random() * window.innerHeight,
      vx: 0,
      vy: 0,
      size: 20 + Math.random() * 40,
      opacity: 0.1 + Math.random() * 0.3,
      angle: 0,
      vAngle: 0,
      orbitAngle: Math.random() * Math.PI * 2,
      orbitSpeed: 0.005 + Math.random() * 0.01,
      orbitRadiusX: 30 + Math.random() * 50,
      orbitRadiusY: 20 + Math.random() * 40,
      flicked: false,
    }));

    let mouseX = -1000;
    let mouseY = -1000;

    const handleMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const handleClick = (e) => {
      const clickX = e.clientX;
      const clickY = e.clientY;

      notesRef.current.forEach(note => {
        const dx = note.x - clickX;
        const dy = note.y - clickY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 80) {
          // Flick effect
          const angle = Math.atan2(dy, dx);
          const force = 1000 / (dist || 1); 
          note.vx = Math.cos(angle) * force * 0.1;
          note.vy = Math.sin(angle) * force * 0.1;
          note.vAngle = (Math.random() - 0.5) * 1;
          note.flicked = true;
          note.opacity = 0.8; // Brighten on click
          
          if (dist < note.size) {
            // Clicked directly on note - show fact
            setPopup({
              text: facts[Math.floor(Math.random() * facts.length)],
              x: note.x,
              y: note.y - 40,
              id: Date.now()
            });
            setTimeout(() => setPopup(null), 2000);
          }
        }
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleClick);

    const updatePhysics = () => {
      notesRef.current.forEach(note => {
        // Normal orbital drift
        if (!note.flicked) {
          note.orbitAngle += note.orbitSpeed;
          const targetX = note.baseX + Math.cos(note.orbitAngle) * note.orbitRadiusX;
          const targetY = note.baseY + Math.sin(note.orbitAngle) * note.orbitRadiusY;
          
          note.x += (targetX - note.x) * 0.02;
          note.y += (targetY - note.y) * 0.02;

          // Repulsion from mouse
          const dx = note.x - mouseX;
          const dy = note.y - mouseY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            const angle = Math.atan2(dy, dx);
            const repelForce = (100 - dist) * 0.05;
            note.x += Math.cos(angle) * repelForce;
            note.y += Math.sin(angle) * repelForce;
          }

          // Slow rotation
          note.angle = Math.sin(note.orbitAngle) * 15;
          // Fade back to normal
          if (note.opacity > 0.4) note.opacity -= 0.01;
        } else {
          // Flicked physics
          note.x += note.vx;
          note.y += note.vy;
          note.angle += note.vAngle * 10;
          
          // Friction
          note.vx *= 0.95;
          note.vy *= 0.95;
          note.vAngle *= 0.95;

          // Fade out slightly
          if (Math.abs(note.vx) < 0.5 && Math.abs(note.vy) < 0.5) {
             if(note.opacity > 0) note.opacity -= 0.02;
             
             if(Math.abs(note.vx) < 0.1 && note.opacity <= 0) {
                // Return to orbit
                note.flicked = false;
                note.baseX = Math.random() * window.innerWidth;
                note.baseY = Math.random() * window.innerHeight;
                note.x = note.baseX;
                note.y = note.baseY;
             }
          }
        }
      });

      // Force render frame (React state is too slow for 60fps, modify DOM directly)
      if (containerRef.current) {
        const children = containerRef.current.children;
        notesRef.current.forEach((note, i) => {
          if (children[i]) {
            children[i].style.transform = `translate(${note.x}px, ${note.y}px) rotate(${note.angle}deg)`;
            children[i].style.opacity = note.opacity;
          }
        });
      }

      requestRef.current = requestAnimationFrame(updatePhysics);
    };

    requestRef.current = requestAnimationFrame(updatePhysics);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
      cancelAnimationFrame(requestRef.current);
    };
  }, []);

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      pointerEvents: 'none',
      zIndex: 2, // Above canvas, but below click interactions? 
      // Need pointerEvents: none so clicks pass through to global, but we track clicks globally via window
      overflow: 'hidden'
    }}>
      <div ref={containerRef}>
        {notesRef.current.map(note => (
          <div key={note.id} style={{
            position: 'absolute',
            top: 0, left: 0, // Using transform for positioning
            fontSize: `${note.size}px`,
            color: 'white',
            willChange: 'transform, opacity',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: `${note.size}px`,
            height: `${note.size}px`,
            marginLeft: `-${note.size/2}px`,
            marginTop: `-${note.size/2}px`
          }}>
            {note.symbol}
          </div>
        ))}
      </div>

      {/* Musical Fact Popup */}
      {popup && (
        <div className="glass-card" style={{
          position: 'absolute',
          left: popup.x,
          top: popup.y,
          transform: 'translate(-50%, -100%)',
          padding: '8px 16px',
          fontSize: '0.85rem',
          fontWeight: '500',
          color: 'white',
          animation: 'fadeInUp 0.3s ease-out forwards',
          pointerEvents: 'none',
          whiteSpace: 'nowrap',
          zIndex: 10
        }}>
          {popup.text}
        </div>
      )}
    </div>
  );
};

export default FloatingNotes;
