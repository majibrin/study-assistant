import { useState } from 'react';
import { Loader2 } from 'lucide-react';

import { LOADER_URL } from '../constants';
import { useTheme } from '../ThemeContext';

export default function Loader({
  message = 'Loading...',
  fullscreen = true,
}) {
  const { colors } = useTheme();
  const [imageFailed, setImageFailed] = useState(false);

  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    background: colors.bg,
    color: colors.text,
    padding: '24px',
    boxSizing: 'border-box',
    textAlign: 'center',
    width: '100%',
    ...(fullscreen
      ? {
          position: 'fixed',
          inset: 0,
          zIndex: 999,
        }
      : {
          minHeight: '180px',
        }),
  };

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      style={containerStyle}
    >
      {LOADER_URL && !imageFailed ? (
        <img
          src={LOADER_URL}
          alt=""
          onError={() => setImageFailed(true)}
          className="thinkora-loader-spin"
          style={{
            width: '80px',
            height: '80px',
            objectFit: 'contain',
          }}
        />
      ) : (
        <Loader2
          size={48}
          color={colors.primary}
          className="thinkora-loader-spin"
          aria-hidden="true"
        />
      )}

      <p style={{
        color: colors.primary,
        fontWeight: 'bold',
        fontSize: '0.95rem',
        marginTop: '20px',
      }}>
        {message}
      </p>

      <style>{`
        .thinkora-loader-spin {
          animation: thinkora-loader-spin 2s linear infinite;
        }

        @keyframes thinkora-loader-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .thinkora-loader-spin {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
