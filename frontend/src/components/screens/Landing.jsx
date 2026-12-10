import {
  BookOpen,
  BrainCircuit,
  ChartNoAxesCombined,
} from 'lucide-react';

import { LOGO_URL } from '../../constants';
import { useTheme } from '../../ThemeContext';

const FEATURES = [
  {
    Icon: BrainCircuit,
    title: 'AI-powered explanations',
    description: 'Understand difficult topics in simple language.',
  },
  {
    Icon: BookOpen,
    title: 'Practice questions',
    description: 'Test your understanding with interactive quizzes.',
  },
  {
    Icon: ChartNoAxesCombined,
    title: 'Personalized learning',
    description: 'Track your progress and identify areas for revision.',
  },
];

export default function Landing({
  onLogin,
  onRegister,
}) {
  const { colors, mode } = useTheme();

  const btnStyle = {
    width: '100%',
    padding: '16px',
    background: colors.primary,
    color: colors.primaryText,
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '1rem',
  };

  const logoWrapStyle = {
    display: 'inline-block',
    marginBottom: '24px',
    borderRadius: '16px',
    maxWidth: '100%',
    boxSizing: 'border-box',
    ...(mode === 'dark' && {
      background: '#ffffff',
      padding: '20px 28px',
    }),
  };

  return (
    <div style={{
      width: '100%',
      textAlign: 'center',
    }}>
      <div style={logoWrapStyle}>
        <img
          src={LOGO_URL}
          alt="Thinkora"
          style={{
            width: '220px',
            maxWidth: '100%',
            height: 'auto',
            display: 'block',
          }}
        />
      </div>

      <h1 style={{
        fontSize: '1.6rem',
        fontWeight: 'bold',
        color: colors.text,
        lineHeight: '1.3',
        marginBottom: '10px',
      }}>
        Study smarter with Thinkora
      </h1>

      <p style={{
        color: colors.textMuted,
        marginBottom: '26px',
        fontSize: '0.95rem',
        lineHeight: '1.6',
      }}>
        Your AI-powered study assistant, designed
        for Nigerian students.
      </p>

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        marginBottom: '28px',
      }}>
        {FEATURES.map(({ Icon, title, description }) => (
          <div
            key={title}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '14px',
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              borderRadius: '10px',
              textAlign: 'left',
            }}
          >
            <Icon
              size={24}
              color={colors.secondary}
              style={{ flexShrink: 0 }}
            />

            <div style={{ minWidth: 0 }}>
              <h3 style={{
                color: colors.text,
                fontSize: '0.95rem',
                margin: '0 0 4px',
              }}>
                {title}
              </h3>

              <p style={{
                color: colors.textMuted,
                fontSize: '0.8rem',
                lineHeight: '1.5',
                margin: 0,
              }}>
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onLogin}
        style={btnStyle}
      >
        Login
      </button>

      <button
        type="button"
        onClick={onRegister}
        style={{
          ...btnStyle,
          background: colors.secondary,
          color: colors.secondaryText,
          marginTop: '12px',
        }}
      >
        Create Account
      </button>
    </div>
  );
}
