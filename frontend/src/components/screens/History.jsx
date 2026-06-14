import React from 'react';

const btnStyle = { width: '100%', padding: '16px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'block' };
const linkBtn = { background: 'none', border: 'none', color: '#3498db', cursor: 'pointer', marginTop: '8px', width: '100%', textAlign: 'center', fontSize: '0.95rem' };
const historyItem = { borderBottom: '1px solid #eee', padding: '15px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' };
const smallBtn = { padding: '8px 15px', background: '#3498db', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' };

const History = ({ history, onOpen, onClear, onHome }) => (
  <>
    <h3 style={{ marginBottom: '20px' }}>Study Library</h3>
    {history.length === 0
      ? <p style={{ textAlign: 'center' }}>No saved studies yet.</p>
      : history.map(s => (
        <div key={s.id} style={historyItem}>
          <span style={{ flex: 1, textAlign: 'left' }}>{s.note.substring(0, 40)}...</span>
          <button onClick={() => onOpen(s)} style={smallBtn}>Open</button>
        </div>
      ))}
    {history.length > 0 && (
      <button onClick={onClear} style={{ ...btnStyle, background: '#e74c3c', marginTop: '20px' }}>Clear History</button>
    )}
    <button onClick={onHome} style={linkBtn}>Back home</button>
  </>
);

export default History;
