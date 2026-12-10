import { LOGO_URL } from '../constants';
import { useTheme } from '../ThemeContext';
import Avatar from './Avatar';

export default function Navbar({
  username,
  avatarUrl,
  onProfile,
}) {
  const { colors, mode } = useTheme();

  const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: '20px',
    gap: '12px',
    boxSizing: 'border-box',
  };

  const logoWrap = {
    display: 'inline-flex',
    alignItems: 'center',
    maxWidth: '100%',
    ...(mode === 'dark' && {
      background: '#ffffff',
      borderRadius: '8px',
      padding: '6px 10px',
    }),
  };

  const profileBtn = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'transparent',
    border: 'none',
    borderRadius: '50%',
    padding: '3px',
    minWidth: '48px',
    minHeight: '48px',
    color: colors.text,
    cursor: 'pointer',
    flexShrink: 0,
  };

  return (
    <header style={headerStyle}>
      <div style={logoWrap}>
        <img
          src={LOGO_URL}
          alt="Thinkora"
          style={{
            width: '90px',
            maxWidth: '100%',
            height: 'auto',
            display: 'block',
          }}
        />
      </div>

      <button
        type="button"
        onClick={onProfile}
        aria-label="Open your profile"
        title="Open profile"
        style={profileBtn}
      >
        <Avatar
          avatarUrl={avatarUrl}
          username={username}
          size={42}
          editable={false}
        />
      </button>
    </header>
  );
}
