import React from 'react';
import { useTheme } from '../../ThemeContext';

const Input = ({ note, onChange, onSubmit, onBack, loading }) => {
  const { colors } = useTheme();
  const textareaStyle = { width: '100%', height: '250px', padding: '15px', borderRadius: '8px', border: `1px solid ${colors.border}`, marginBottom: '15px', fontSize: '1rem', boxSizing: 'border-box', background: colors.inputBg, color: colors.text };
  const linkBtn = { background: 'none', border: 'none', color: colors.secondary, cursor: 'pointer', marginTop: '8px', width: '100%', textAlign: 'center', fontSize: '0.95rem' };

  return (
    <>
      <h3 style={{ marginBottom: '15px', color: colors.text }}>Paste your note or topic</h3>
      <textarea style={textareaStyle} value={note}
        onChange={e => onChange(e.target.value)}
        placeholder="E.g. Law of Contract..." />
      <button onClick={onSubmit} disabled={loading} style={{
        width: '100%', padding: '16px', border: 'none', borderRadius: '8px',
        cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'block',
        background: loading ? colors.surfaceAlt : colors.primary, color: loading ? colors.textMuted : colors.primaryText
      }}>
        {loading ? 'Analyzing...' : 'Explain This'}
      </button>
      <button onClick={onBack} style={linkBtn}>Back</button>
    </>
  );
};

export default Input;
