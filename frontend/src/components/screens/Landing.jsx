import React from 'react';
import { LOGO_URL } from '../../constants';

const btnStyle = { width: '100%', padding: '16px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'block' };

const Landing = ({ onLogin, onRegister }) => (
  <>
    <img src={LOGO_URL} style={{ width: '220px', marginBottom: '30px' }} alt="Logo" />
    <h2 style={{ fontSize: '1.6rem', fontWeight: 'bold' }}>Study smarter for your courses</h2>
    <p style={{ color: '#7f8c8d', marginBottom: '30px', textAlign: 'center' }}>AI-powered clarity for Nigerian university students.</p>
    <button onClick={onLogin} style={btnStyle}>Login</button>
    <button onClick={onRegister} style={{ ...btnStyle, background: '#2c3e50', marginTop: '12px' }}>Create Account</button>
  </>
);

export default Landing;
