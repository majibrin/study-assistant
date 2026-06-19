import React from 'react';
import { LOGO_URL } from '../constants';

const avatarStyle = {
  width: '42px', height: '42px', borderRadius: '50%',
  background: '#27ae60', color: '#fff', display: 'flex',
  alignItems: 'center', justifyContent: 'center',
  fontWeight: 'bold', fontSize: '1.1rem', cursor: 'pointer', flexShrink: 0
};

const Navbar = ({ username, onProfile }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: '20px' }}>
    <img src={LOGO_URL} style={{ width: '90px' }} alt="Thinkora" />
    <div onClick={onProfile} style={avatarStyle}>
      {username ? username.charAt(0).toUpperCase() : '?'}
    </div>
  </div>
);

export default Navbar;
