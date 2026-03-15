import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { RevenueBarChart, RevenuePieChart } from '../../components/RevenueChart';

const RevenueTracker = () => {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [artistId, setArtistId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form states
  const [source, setSource] = useState('Streaming');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    const fetchRevenue = async () => {
      if (!user) return;
      try {
        setLoading(true);
        // Get Artist ID
        const { data: profile } = await supabase
          .from('artist_profiles')
          .select('id')
          .eq('user_id', user.id)
          .single();

        if (profile) {
          setArtistId(profile.id);
          // Get Entries
          const { data: revs } = await supabase
            .from('revenue_entries')
            .select('*')
            .eq('artist_id', profile.id)
            .order('date', { ascending: false });

          if (revs) setEntries(revs);
        }
      } catch (err) {
        console.error('Error fetching revenue:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchRevenue();
  }, [user]);

  const handleAddEntry = async (e) => {
    e.preventDefault();
    if (!amount || !artistId) return;

    try {
      const { data, error } = await supabase
        .from('revenue_entries')
        .insert({
          artist_id: artistId,
          source,
          amount: parseFloat(amount),
          currency: 'INR',
          description,
          date: new Date().toISOString()
        })
        .select();

      if (error) throw error;
      if (data) setEntries([data[0], ...entries]);
      
      setAmount('');
      setDescription('');
    } catch (err) {
      console.error('Error adding revenue:', err);
    }
  };

  // Prepare chart data
  const totalRevenue = entries.reduce((sum, item) => sum + item.amount, 0);
  
  const sourceData = Object.entries(
    entries.reduce((acc, curr) => {
      acc[curr.source] = (acc[curr.source] || 0) + curr.amount;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  // Mock bar chart data using last 6 months grouping for demo
  const monthlyData = [
    { month: 'Oct', amount: 4000 },
    { month: 'Nov', amount: 3000 },
    { month: 'Dec', amount: 2000 },
    { month: 'Jan', amount: 2780 },
    { month: 'Feb', amount: 1890 },
    { month: 'Mar', amount: 2390 },
  ];

  if (loading) return <div style={{ padding: '100px 5%', textAlign: 'center' }}>Loading dashboard...</div>;
  if (!artistId) return <div style={{ padding: '100px 5%', textAlign: 'center' }}>Please finish onboarding first.</div>;

  return (
    <div className="animate-fade-in-up" style={{ padding: '100px 5% 5rem', maxWidth: '1400px', margin: '0 auto' }}>
      
      <header style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Revenue Tracker</h1>
          <p style={{ color: 'var(--text-muted)' }}>Monitor your independent earnings in real-time.</p>
        </div>
        
        <div className="glass-panel" style={{ padding: '1.5rem', minWidth: '250px', borderLeft: '4px solid #a855f7' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Total Earnings</div>
          <div className="text-gradient" style={{ fontSize: '2.5rem', fontWeight: '800' }}>
            ₹{totalRevenue.toLocaleString()}
          </div>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
        <RevenueBarChart data={monthlyData} />
        <RevenuePieChart data={sourceData} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)', gap: '2rem' }}>
        
        {/* Add Entry Form */}
        <div className="glass-panel" style={{ padding: '2rem', height: 'fit-content' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Add Revenue</h2>
          <form onSubmit={handleAddEntry} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Source</label>
              <select 
                value={source} 
                onChange={e => setSource(e.target.value)}
                style={{ width: '100%', padding: '0.8rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px' }}
              >
                <option value="Streaming" style={{color:'black'}}>Streaming</option>
                <option value="Live Shows" style={{color:'black'}}>Live Shows</option>
                <option value="Merchandise" style={{color:'black'}}>Merchandise</option>
                <option value="Fan Tips" style={{color:'black'}}>Fan Tips (External)</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Amount (₹)</label>
              <input 
                type="number" 
                value={amount} 
                onChange={e => setAmount(e.target.value)}
                required
                style={{ width: '100%', padding: '0.8rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Description</label>
              <input 
                type="text" 
                value={description} 
                onChange={e => setDescription(e.target.value)}
                placeholder="e.g., Spotify Q1 Payout"
                style={{ width: '100%', padding: '0.8rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px' }}
              />
            </div>

            <button type="submit" className="btn-primary hover-scale" style={{ marginTop: '1rem', padding: '1rem' }}>
              Add Entry
            </button>
          </form>
        </div>

        {/* History Table */}
        <div className="glass-panel" style={{ padding: '2rem', overflowX: 'auto' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Recent Transactions</h2>
          
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                <th style={{ padding: '1rem 0', color: 'var(--text-muted)', fontWeight: '500' }}>Date</th>
                <th style={{ padding: '1rem 0', color: 'var(--text-muted)', fontWeight: '500' }}>Source</th>
                <th style={{ padding: '1rem 0', color: 'var(--text-muted)', fontWeight: '500' }}>Description</th>
                <th style={{ padding: '1rem 0', color: 'var(--text-muted)', fontWeight: '500', textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {entries.length === 0 ? (
                <tr><td colSpan="4" style={{ padding: '2rem 0', textAlign: 'center', color: 'var(--text-muted)' }}>No revenue tracked yet.</td></tr>
              ) : (
                entries.map(entry => (
                  <tr key={entry.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '1rem 0', fontSize: '0.9rem' }}>{new Date(entry.date).toLocaleDateString()}</td>
                    <td style={{ padding: '1rem 0' }}>
                      <span style={{ 
                        padding: '0.3rem 0.6rem', 
                        background: 'rgba(255,255,255,0.05)', 
                        borderRadius: '4px', 
                        fontSize: '0.8rem' 
                      }}>
                        {entry.source}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{entry.description || '-'}</td>
                    <td style={{ padding: '1rem 0', textAlign: 'right', fontWeight: 'bold' }}>₹{entry.amount.toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};

export default RevenueTracker;
