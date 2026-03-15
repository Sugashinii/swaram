import React, { useEffect, useState } from 'react';

const ImpactStats = ({ label, value, prefix = '', suffix = '', duration = 2000 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime = null;
    const finalValue = parseInt(value.toString().replace(/,/g, ''), 10);
    if (isNaN(finalValue)) {
      setCount(value);
      return;
    }

    const animateCount = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const percentage = Math.min(progress / duration, 1);
      
      // Easing function: easeOutQuart
      const easeOut = 1 - Math.pow(1 - percentage, 4);
      
      setCount(Math.floor(easeOut * finalValue));

      if (percentage < 1) {
        requestAnimationFrame(animateCount);
      } else {
        setCount(finalValue);
      }
    };

    requestAnimationFrame(animateCount);
  }, [value, duration]);

  return (
    <div className="glass-panel hover-scale" style={{ padding: '2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.5rem', animation: 'fadeInUp 0.8s ease' }}>
      <h3 style={{ color: 'var(--text-muted)', fontSize: '1rem', fontWeight: '500' }}>{label}</h3>
      <div className="text-gradient" style={{ fontSize: '3rem', fontWeight: '800', lineHeight: 1 }}>
        {prefix}{count.toLocaleString()}{suffix}
      </div>
    </div>
  );
};

export default ImpactStats;
