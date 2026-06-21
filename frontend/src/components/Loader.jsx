import React from 'react';
import { LOADER_URL } from '../constants';
import { useTheme } from '../ThemeContext';

const Loader = () => {
  const { colors } = useTheme();
  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
      display: 'flex', flexDirection: 'column',
      justifyContent: 'center', alignItems: 'center',
      background: colors.bg, zIndex: 999
    }}>
      <img src={LOADER_URL} style={{ width: '80px', animation: 'spin 2s linear infinite' }} alt="Loading" />
      <p style={{ color: colors.primary, fontWeight: 'bold', marginTop: '20px' }}>Thinking...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default Loader;
