import React from 'react';

const btnStyle = { width: '100%', padding: '16px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'block' };
const linkBtn = { background: 'none', border: 'none', color: '#3498db', cursor: 'pointer', marginTop: '8px', width: '100%', textAlign: 'center', fontSize: '0.95rem' };

const Home = ({ onStudy, onLibrary, onDashboard, profile, weakTopics }) => (
  <>
    {profile.streak > 0 && (
      <div style={{ background: '#fff8e1', border: '1px solid #f39c12', borderRadius: '10px', padding: '12px', marginBottom: '16px', textAlign: 'center' }}>
        <span style={{ fontSize: '1.3rem' }}>🔥</span>
        <span style={{ fontWeight: 'bold', color: '#e67e22', marginLeft: '6px' }}>{profile.streak} day streak! Keep it up.</span>
      </div>
    )}
    {weakTopics.length > 0 && (
      <div style={{ background: '#fdecea', border: '1px solid #c0392b', borderRadius: '10px', padding: '12px', marginBottom: '16px', textAlign: 'left' }}>
        <p style={{ margin: 0, fontWeight: 'bold', color: '#c0392b', marginBottom: '6px' }}>⚠️ Revisit these topics:</p>
        <p style={{ margin: 0, fontSize: '0.9rem', color: '#922b21' }}>{weakTopics.join(', ')}</p>
      </div>
    )}
    <h3 style={{ marginBottom: '20px' }}>What are you studying today?</h3>
    <button onClick={onStudy} style={btnStyle}>Start Studying</button>
    <button onClick={onDashboard} style={{ ...btnStyle, background: '#3498db', marginTop: '12px' }}>My Progress</button>
    <button onClick={onLibrary} style={{ ...btnStyle, background: '#95a5a6', marginTop: '12px' }}>View Library</button>
  </>
);

export default Home;
