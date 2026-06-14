import React from 'react';

const textareaStyle = { width: '100%', height: '250px', padding: '15px', borderRadius: '8px', border: '1px solid #ddd', marginBottom: '15px', fontSize: '1rem', boxSizing: 'border-box' };
const linkBtn = { background: 'none', border: 'none', color: '#3498db', cursor: 'pointer', marginTop: '8px', width: '100%', textAlign: 'center', fontSize: '0.95rem' };

const Input = ({ note, onChange, onSubmit, onBack, loading }) => (
  <>
    <h3 style={{ marginBottom: '15px' }}>Paste your note or topic</h3>
    <textarea style={textareaStyle} value={note}
      onChange={e => onChange(e.target.value)}
      placeholder="E.g. Law of Contract..." />
    <button onClick={onSubmit} disabled={loading} style={{
      width: '100%', padding: '16px', border: 'none', borderRadius: '8px',
      cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'block',
      background: loading ? '#95a5a6' : '#27ae60', color: 'white'
    }}>
      {loading ? 'Analyzing...' : 'Explain This'}
    </button>
    <button onClick={onBack} style={linkBtn}>Back</button>
  </>
);

export default Input;
