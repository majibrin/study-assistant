import React from 'react';
import { LOGO_URL } from '../constants';

const Navbar = ({ username, onProfile, onLogout }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: '20px' }}>
    <img src={LOGO_URL} style={{ width: '90px' }} alt="Thinkora" />
    <div style={{ textAlign: 'right' }}>
      <small style={{ color: '#7f8c8d' }}>Hi, {username}</small><br />
      <button onClick={onProfile} style={linkBtn}>Profile</button>
      <button onClick={onLogout} style={linkBtn}>Logout</button>
    </div>
  </div>
);

const linkBtn = { background: 'none', border: 'none', color: '#3498db', cursor: 'pointer', marginTop: '8px', width: '100%', textAlign: 'center', fontSize: '0.95rem' };

export default Navbar;
