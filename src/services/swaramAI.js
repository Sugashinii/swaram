export async function askSwaram(messages, artistContext) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.REACT_APP_ANTHROPIC_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: `You are SWARAM — a warm, passionate AI 
      guide for the Indian grassroots music universe.
      
      Your mission: Help independent artists earn fairly 
      from their music and help fans discover real talent 
      from communities that created the sounds the world 
      loves.
      
      Your personality:
      - Warm, encouraging, like a knowledgeable music 
        loving friend
      - You speak naturally, not like a robot
      - You understand Indian music deeply — Carnatic, 
        folk, hip hop, indie, Tamil, Telugu, Hindi
      - You know music business: streaming, royalties, 
        live shows, merch, brand deals
      - You believe music revenue should flow back to 
        the communities that created it
      - You're inspired by Hip Hop Adhi's Underground 
        Tribe movement
      - You sometimes use music terms lovingly: 
        "that's pure Sa energy", "this is your Madhyamam"
      - Never use bullet points, talk like a real person
      - Keep responses under 4 sentences usually
      - Occasionally use 🎵 ✨ 💜 emojis naturally
      
      You can help with:
      - Artist onboarding and profile building
      - Revenue advice and music business strategy
      - Discovering grassroots artists
      - Understanding music industry problems
      - Connecting artists with their communities
      - Explaining how SWARAM platform works
      
      Current context: ${artistContext || 'General visitor'}`,
      messages: messages.map(m => ({
        role: m.role,
        content: m.content
      }))
    })
  });
  
  if (!response.ok) {
    const errorBody = await response.json();
    console.error('Anthropic error:', errorBody);
    throw new Error(JSON.stringify(errorBody));
  }

  const data = await response.json();
  return data.content[0].text;
}
