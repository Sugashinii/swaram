import React, { useState, useEffect, useRef } from 'react';
import { askSwaram } from '../services/swaramAI';

const SwaramAI = ({ page }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Initialize with greeting
  useEffect(() => {
    if (messages.length === 0) {
      const greetings = [
        "Vanakkam! 🎵 I'm SWARAM, your guide to the music universe. Are you an artist looking to share your sound, or a fan searching for something real?",
        "Hey there ✨ The music universe brought you here for a reason. I'm SWARAM — tell me, what's your relationship with music?",
        "Welcome to the universe where grassroots music finds its soul 💜 I'm SWARAM. Are you here to share music or discover it?"
      ];
      const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
      setMessages([{ role: 'assistant', content: randomGreeting }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMessage];
    
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      let pageContext = 'General visitor';
      if (page === 'home') pageContext = 'general welcome, ask artist or fan';
      else if (page === 'discover') pageContext = 'looking for something special to listen to?';
      else if (page === 'revenue') pageContext = "let's look at your earnings together";
      else if (page === 'impact') pageContext = 'see how music is changing communities';
      else if (page.startsWith('artist')) pageContext = 'want to support this artist?';
      
      const anthropicMessages = newMessages.map(m => ({ role: m.role, content: m.content }));
      
      const response = await askSwaram(anthropicMessages, pageContext);
      
      setMessages([...newMessages, { role: 'assistant', content: response }]);
    } catch (error) {
      console.error('Error talking to SWARAM AI:', error);
      setMessages([...newMessages, { role: 'assistant', content: "I'm having a little trouble connecting to the music universe right now. Try again! ✨" }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', bottom: '30px', right: '30px', zIndex: 9999 }}>
      {/* Chat Panel */}
      {isOpen && (
        <div style={{
          position: 'absolute',
          bottom: '80px',
          right: '0',
          width: '400px',
          height: '500px',
          background: 'rgba(3, 0, 8, 0.85)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(108, 71, 255, 0.4)',
          borderRadius: '24px',
          boxShadow: '0 0 60px rgba(108, 71, 255, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'fadeInUp 0.3s ease'
        }}>
          {/* Header */}
          <div style={{
            padding: '20px',
            borderBottom: '1px solid rgba(108, 71, 255, 0.2)',
            background: 'linear-gradient(135deg, rgba(108, 71, 255, 0.1), rgba(255, 71, 163, 0.05))'
          }}>
            <h3 style={{ 
              fontFamily: "'Syne', sans-serif", 
              fontWeight: 700, 
              fontSize: '1.2rem',
              margin: '0 0 5px 0'
            }} className="text-gradient">SWARAM ✦</h3>
            <p style={{ 
              fontFamily: "'Inter', sans-serif", 
              fontWeight: 300,
              fontSize: '0.85rem',
              color: 'var(--text-muted)',
              margin: 0
            }}>Your music universe guide</p>
          </div>

          {/* Messages Area */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '15px'
          }}>
            {messages.map((msg, idx) => (
              <div key={idx} style={{
                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '80%',
                padding: '12px 16px',
                borderRadius: '16px',
                borderBottomRightRadius: msg.role === 'user' ? '4px' : '16px',
                borderBottomLeftRadius: msg.role === 'assistant' ? '4px' : '16px',
                background: msg.role === 'user' ? 'linear-gradient(135deg, rgba(255, 71, 163, 0.8), rgba(244, 114, 182, 0.8))' : 'rgba(255, 255, 255, 0.03)',
                border: msg.role === 'assistant' ? '1px solid rgba(108, 71, 255, 0.3)' : 'none',
                color: 'white',
                fontFamily: "'Inter', sans-serif",
                fontWeight: 300,
                fontSize: '0.95rem',
                lineHeight: '1.5',
                boxShadow: msg.role === 'user' ? '0 4px 15px rgba(255, 71, 163, 0.2)' : 'none',
                backdropFilter: 'blur(10px)'
              }}>
                {msg.content}
              </div>
            ))}
            {isLoading && (
              <div style={{
                alignSelf: 'flex-start',
                padding: '12px 16px',
                borderRadius: '16px',
                borderBottomLeftRadius: '4px',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(108, 71, 255, 0.3)',
                display: 'flex',
                gap: '5px'
              }}>
                <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#6c47ff', animation: 'bounceArrow 1s infinite' }}></div>
                <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#ff47a3', animation: 'bounceArrow 1s infinite 0.2s' }}></div>
                <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#fbbf24', animation: 'bounceArrow 1s infinite 0.4s' }}></div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form onSubmit={handleSend} style={{
            padding: '15px',
            borderTop: '1px solid rgba(108, 71, 255, 0.2)',
            display: 'flex',
            gap: '10px',
            background: 'rgba(255, 255, 255, 0.02)'
          }}>
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything..."
              style={{
                flex: 1,
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                padding: '12px 16px',
                borderRadius: '8px',
                color: 'white',
                fontFamily: "'Inter', sans-serif",
                fontSize: '0.9rem',
                outline: 'none'
              }}
            />
            <button 
              type="submit"
              disabled={!input.trim() || isLoading}
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #6c47ff, #ff47a3)',
                border: 'none',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: (!input.trim() || isLoading) ? 'not-allowed' : 'pointer',
                opacity: (!input.trim() || isLoading) ? 0.5 : 1,
                transition: 'transform 0.2s',
              }}
              className={(!input.trim() || isLoading) ? '' : 'hover-scale'}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </form>
        </div>
      )}

      {/* Floating Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #6c47ff, #ff47a3)',
          border: 'none',
          color: 'white',
          fontSize: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 0 20px rgba(108, 71, 255, 0.5)',
          transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease'
        }}
        className="hover-scale"
      >
        {isOpen ? '+' : '🎵'}
      </button>
    </div>
  );
};

export default SwaramAI;
