import {
  Home,
  BookOpen,
  BarChart3,
  User,
} from 'lucide-react';

import { useTheme } from '../ThemeContext';

export default function BottomNav({
  screen,
  onHome,
  onStudy,
  onDashboard,
  onProfile,
}) {
  const { colors } = useTheme();

  const items = [
    {
      label: 'Home',
      Icon: Home,
      screens: ['home', 'history'],
      onClick: onHome,
    },
    {
      label: 'Study',
      Icon: BookOpen,
      screens: ['input', 'explanation', 'questions'],
      onClick: onStudy,
    },
    {
      label: 'Progress',
      Icon: BarChart3,
      screens: ['dashboard'],
      onClick: onDashboard,
    },
    {
      label: 'Profile',
      Icon: User,
      screens: ['profile', 'settings'],
      onClick: onProfile,
    },
  ];

  const wrapStyle = {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    width: '100%',
    background: colors.navBg,
    borderTop: `1px solid ${colors.navBorder}`,
    padding: '8px 0 calc(8px + env(safe-area-inset-bottom, 0px))',
    zIndex: 100,
    boxShadow: `0 -2px 10px ${colors.shadow}`,
    boxSizing: 'border-box',
  };

  const innerStyle = {
    display: 'flex',
    justifyContent: 'space-around',
    alignItems: 'center',
    maxWidth: '500px',
    margin: '0 auto',
    width: '100%',
  };

  const itemStyle = active => ({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'transparent',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    color: active
      ? colors.primary
      : colors.textMuted,
    fontSize: '0.75rem',
    fontWeight: active ? 'bold' : 'normal',
    flex: 1,
    minWidth: 0,
    minHeight: '48px',
    padding: '6px 4px',
    gap: '4px',
  });

  return (
    <nav
      aria-label="Main navigation"
      style={wrapStyle}
    >
      <div style={innerStyle}>
        {items.map(item => {
          const active = item.screens.includes(screen);
          const Icon = item.Icon;

          return (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              aria-current={active ? 'location' : undefined}
              style={itemStyle(active)}
            >
              <Icon
                size={22}
                strokeWidth={active ? 2.5 : 2}
                aria-hidden="true"
              />

              <span>{item.label}</span>

              <span
                aria-hidden="true"
                style={{
                  width: '16px',
                  height: '3px',
                  borderRadius: '3px',
                  background: active
                    ? colors.primary
                    : 'transparent',
                }}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
