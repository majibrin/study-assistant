import React from 'react';
import { useTheme } from '../../ThemeContext';

const History = ({ history, onOpen, onClear, onHome }) => {
  const { colors } = useTheme();
  const btnStyle = { width: '100%', padding: '16px', background: colors.primary, color: colors.primaryText, border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'block' };
  const linkBtn = { background: 'none', border: 'none', color: colors.secondary, cursor: 'pointer', marginTop: '8px', width: '100%', textAlign: 'center', fontSize: '0.95rem' };
  const historyItem = { borderBottom: `1px solid ${colors.border}`, padding: '15px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: colors.text };
  const smallBtn = { padding: '8px 15px', background: colors.secondary, color: colors.secondaryText, border: 'none', borderRadius: '5px', cursor: 'pointer' };

  return (
    <>
      <h3 style={{ marginBottom: '20px', color: colors.text }}>Study Library</h3>
      {history.length === 0
        ? <p style={{ textAlign: 'center', color: colors.textMuted }}>No saved studies yet.</p>
        : history.map(s => (
          <div key={s.id} style={historyItem}>
            <span style={{ flex: 1, textAlign: 'left' }}>{s.note.substring(0, 40)}...</span>
            <button onClick={() => onOpen(s)} style={smallBtn}>Open</button>
          </div>
        ))}
      {history.length > 0 && (
        <button onClick={onClear} style={{ ...btnStyle, background: colors.danger, color: '#fff', marginTop: '20px' }}>Clear History</button>
      )}
      <button onClick={onHome} style={linkBtn}>Back home</button>
    </>
  );
};

export default History;
