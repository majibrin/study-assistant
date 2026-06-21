import React from 'react';
import { LOGO_URL } from '../constants';
import { useTheme } from '../ThemeContext';

const Navbar = ({ username, onProfile }) => {
  const { colors, mode } = useTheme();
  const avatarStyle = {
    width: '42px', height: '42px', borderRadius: '50%',
    background: colors.primary, color: colors.primaryText, display: 'flex',
    alignItems: 'center', justifyContent: 'center',
    fontWeight: 'bold', fontSize: '1.1rem', cursor: 'pointer', flexShrink: 0
  };
  const logoWrap = mode === 'dark'
    ? { background: '#ffffff', borderRadius: '8px', padding: '6px 10px', display: 'inline-flex' }
    : { display: 'inline-flex' };

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: '20px' }}>
      <div style={logoWrap}>
        <img src={LOGO_URL} style={{ width: '90px', display: 'block' }} alt="Thinkora" />
      </div>
      <div onClick={onProfile} style={avatarStyle}>
        {username ? username.charAt(0).toUpperCase() : '?'}
      </div>
    </div>
  );
};

export default Navbar;
