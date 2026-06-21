import React from 'react';
import { useTheme } from '../ThemeContext';

const Layout = ({ children, centered = false, withBottomNav = false }) => {
  const { colors } = useTheme();
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: centered ? 'center' : 'flex-start',
      width: '100%', minHeight: '100vh',
      padding: '20px', paddingBottom: withBottomNav ? '90px' : '20px',
      boxSizing: 'border-box',
      background: colors.bg, color: colors.text
    }}>
      <div style={{ width: '100%', maxWidth: '500px', textAlign: 'center' }}>
        {children}
      </div>
    </div>
  );
};

export default Layout;
