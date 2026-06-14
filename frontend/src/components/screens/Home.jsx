import React from 'react';

const btnStyle = { width: '100%', padding: '16px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'block' };

const Home = ({ onStudy, onLibrary }) => (
  <>
    <h3 style={{ marginBottom: '20px' }}>What are you studying today?</h3>
    <button onClick={onStudy} style={btnStyle}>Start Studying</button>
    <button onClick={onLibrary} style={{ ...btnStyle, background: '#95a5a6', marginTop: '12px' }}>View Library</button>
  </>
);

export default Home;
