import { useTheme } from '../ThemeContext';

const MAX_CONTENT_WIDTH = '500px';

export default function Layout({
  children,
  centered = false,
  withBottomNav = false,
}) {
  const { colors } = useTheme();

  const layoutStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    width: '100%',
    minHeight: '100vh',
    padding: '20px',
    paddingTop: 'calc(20px + env(safe-area-inset-top, 0px))',
    paddingBottom: withBottomNav
      ? 'calc(100px + env(safe-area-inset-bottom, 0px))'
      : 'calc(20px + env(safe-area-inset-bottom, 0px))',
    boxSizing: 'border-box',
    background: colors.bg,
    color: colors.text,
  };

  const contentStyle = {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    minWidth: 0,
    marginBlock: centered ? 'auto' : '0',
    textAlign: 'center',
    boxSizing: 'border-box',
    overflowWrap: 'anywhere',
  };

  return (
    <div
      className="app-layout"
      style={layoutStyle}
    >
      <main style={contentStyle}>
        {children}
      </main>

      <style>{`
        @supports (min-height: 100dvh) {
          .app-layout {
            min-height: 100dvh !important;
          }
        }
      `}</style>
    </div>
  );
}
