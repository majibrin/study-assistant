import React from 'react';
import { LOGO_URL } from '../../constants';
import { useTheme } from '../../ThemeContext';

const Landing = ({ onLogin, onRegister }) => {
  const { colors, mode } = useTheme();
  const btnStyle = { width: '100%', padding: '16px', background: colors.primary, color: colors.primaryText, border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'block' };

  const logoWrapStyle = mode === 'dark'
    ? { background: '#ffffff', borderRadius: '16px', padding: '20px 28px', display: 'inline-block', marginBottom: '30px' }
    : { display: 'inline-block', marginBottom: '30px' };

  return (
    <>
      <div style={logoWrapStyle}>
        <img src={LOGO_URL} style={{ width: '220px', display: 'block' }} alt="Logo" />
      </div>
      <h2 style={{ fontSize: '1.6rem', fontWeight: 'bold', color: colors.text }}>Study smarter for your courses</h2>
      <p style={{ color: colors.textMuted, marginBottom: '30px', textAlign: 'center' }}>AI-powered clarity for Nigerian university students.</p>
      <button onClick={onLogin} style={btnStyle}>Login</button>
      <button onClick={onRegister} style={{ ...btnStyle, background: colors.secondary, color: colors.secondaryText, marginTop: '12px' }}>Create Account</button>
    </>
  );
};

export default Landing;
