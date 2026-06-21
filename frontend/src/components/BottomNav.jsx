import React from 'react';
import { Home, BookOpen, BarChart3, User } from 'lucide-react';
import { useTheme } from '../ThemeContext';

const BottomNav = ({ screen, onHome, onStudy, onDashboard, onProfile }) => {
  const { colors } = useTheme();

  const wrapStyle = {
    position: 'fixed', bottom: 0, left: 0, width: '100%',
    background: colors.navBg, borderTop: `1px solid ${colors.navBorder}`,
    display: 'flex', justifyContent: 'space-around', alignItems: 'center',
    padding: '8px 0 calc(8px + env(safe-area-inset-bottom))',
    zIndex: 100, boxShadow: `0 -2px 10px ${colors.shadow}`
  };

  const itemStyle = (active) => ({
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    background: 'none', border: 'none', cursor: 'pointer',
    color: active ? colors.primary : colors.textMuted, fontSize: '0.7rem',
    fontWeight: active ? 'bold' : 'normal', flex: 1, gap: '2px'
  });

  return (
    <div style={wrapStyle}>
      <button onClick={onHome} style={itemStyle(screen === 'home')}>
        <Home size={22} strokeWidth={2.2} />Home
      </button>
      <button onClick={onStudy} style={itemStyle(['input', 'explanation', 'questions'].includes(screen))}>
        <BookOpen size={22} strokeWidth={2.2} />Study
      </button>
      <button onClick={onDashboard} style={itemStyle(screen === 'dashboard')}>
        <BarChart3 size={22} strokeWidth={2.2} />Progress
      </button>
      <button onClick={onProfile} style={itemStyle(screen === 'profile')}>
        <User size={22} strokeWidth={2.2} />Profile
      </button>
    </div>
  );
};

export default BottomNav;
