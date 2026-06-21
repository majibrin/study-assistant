import React from 'react';
import { useTheme } from '../../ThemeContext';

const Explanation = ({ result, onQuestions, onHome }) => {
  const { colors } = useTheme();
  const cardStyle = { background: colors.surface, padding: '20px', borderRadius: '12px', border: `1px solid ${colors.border}`, marginBottom: '20px', width: '100%', boxSizing: 'border-box', color: colors.text };
  const btnStyle = { width: '100%', padding: '16px', background: colors.primary, color: colors.primaryText, border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'block' };
  const linkBtn = { background: 'none', border: 'none', color: colors.secondary, cursor: 'pointer', marginTop: '8px', width: '100%', textAlign: 'center', fontSize: '0.95rem' };

  const formatText = (text) => {
    return text.split('\n').map((line, i) => {
      if (!line.trim()) return null;
      const parts = line.split(/\*\*(.*?)\*\*/g);
      const rendered = parts.map((part, j) =>
        j % 2 === 1 ? <strong key={j}>{part}</strong> : part
      );
      if (line.startsWith('*')) return <li key={i} style={{ marginBottom: '5px' }}>{rendered}</li>;
      return <p key={i} style={{ lineHeight: '1.6' }}>{rendered}</p>;
    });
  };

  return (
    <>
      <div style={cardStyle}>
        <h3 style={{ textAlign: 'center', marginBottom: '15px', color: colors.text }}>Simplified Explanation</h3>
        {formatText(result.explanation)}
      </div>
      <button onClick={onQuestions} style={btnStyle}>Practice Questions</button>
      <button onClick={onHome} style={linkBtn}>Back home</button>
    </>
  );
};

export default Explanation;
