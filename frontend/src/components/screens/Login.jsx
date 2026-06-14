import React from 'react';

const inputStyle = { width: '100%', padding: '14px', borderRadius: '8px', border: '1px solid #ddd', marginBottom: '12px', fontSize: '1rem', boxSizing: 'border-box', background: '#fff' };
const btnStyle = { width: '100%', padding: '16px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'block' };
const linkBtn = { background: 'none', border: 'none', color: '#3498db', cursor: 'pointer', marginTop: '8px', width: '100%', textAlign: 'center', fontSize: '0.95rem' };
const errorStyle = { color: '#e74c3c', background: '#fdecea', padding: '10px', borderRadius: '6px', marginBottom: '12px', textAlign: 'center' };

const Login = ({ form, onChange, onSubmit, onRegisterLink, error }) => (
  <>
    <h3 style={{ marginBottom: '20px' }}>Welcome Back</h3>
    {error && <p style={errorStyle}>{error}</p>}
    <input style={inputStyle} placeholder="Username" value={form.username}
      onChange={e => onChange('username', e.target.value)} />
    <input style={inputStyle} type="password" placeholder="Password" value={form.password}
      onChange={e => onChange('password', e.target.value)} />
    <button onClick={onSubmit} style={btnStyle}>Login</button>
    <button onClick={onRegisterLink} style={linkBtn}>No account? Register</button>
  </>
);

export default Login;
