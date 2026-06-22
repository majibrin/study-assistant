import React from 'react';
import { LOGO_URL } from '../constants';
import { useTheme } from '../ThemeContext';
import Avatar from './Avatar';

const Navbar = ({ username, avatarUrl, onProfile }) => {
  const { mode } = useTheme();
  const logoWrap = mode === 'dark'
    ? { background: '#ffffff', borderRadius: '8px', padding: '6px 10px', display: 'inline-flex' }
    : { display: 'inline-flex' };

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: '20px' }}>
      <div style={logoWrap}>
        <img src={LOGO_URL} style={{ width: '90px', display: 'block' }} alt="Thinkora" />
      </div>
      <div onClick={onProfile} style={{ cursor: 'pointer' }}>
        <Avatar avatarUrl={avatarUrl} username={username} size={42} editable={false} />
      </div>
    </div>
  );
};

export default Navbar;
