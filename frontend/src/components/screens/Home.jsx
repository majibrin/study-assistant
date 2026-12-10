import {
  Flame,
  AlertTriangle,
  BookOpen,
  BarChart3,
  Library,
  ChevronRight,
} from 'lucide-react';

import { useTheme } from '../../ThemeContext';

export default function Home({
  onStudy,
  onLibrary,
  onDashboard,
  profile,
  weakTopics = [],
}) {
  const { colors } = useTheme();

  const firstName =
    profile.first_name || profile.username;

  const streak = profile.streak || 0;

  const actions = [
    {
      title: 'Start Studying',
      description: 'Understand a topic and practice questions',
      Icon: BookOpen,
      onClick: onStudy,
      background: colors.primary,
      color: colors.primaryText,
      border: 'none',
    },
    {
      title: 'My Progress',
      description: 'Track your learning and quiz performance',
      Icon: BarChart3,
      onClick: onDashboard,
      background: colors.secondary,
      color: colors.secondaryText,
      border: 'none',
    },
    {
      title: 'Study Library',
      description: 'Revisit your saved explanations and quizzes',
      Icon: Library,
      onClick: onLibrary,
      background: colors.surfaceAlt,
      color: colors.text,
      border: `1px solid ${colors.border}`,
    },
  ];

  return (
    <div style={{ width: '100%' }}>
      <div style={{
        textAlign: 'center',
        marginBottom: '24px',
      }}>
        <h2 style={{
          color: colors.text,
          marginBottom: '8px',
          overflowWrap: 'anywhere',
        }}>
          {firstName
            ? `Hello, ${firstName}!`
            : 'Welcome to Thinkora!'}
        </h2>

        <p style={{
          color: colors.textMuted,
          fontSize: '0.95rem',
        }}>
          What are you studying today?
        </p>
      </div>

      {streak > 0 && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          background: colors.warningBg,
          border: `1px solid ${colors.warningText}`,
          borderRadius: '10px',
          padding: '12px',
          marginBottom: '16px',
        }}>
          <Flame
            size={22}
            color={colors.warningText}
          />

          <span style={{
            fontWeight: 'bold',
            color: colors.warningText,
          }}>
            {streak} {streak === 1 ? 'day' : 'days'} streak!
            Keep it up.
          </span>
        </div>
      )}

      {weakTopics.length > 0 && (
        <section style={{
          background: colors.dangerBg,
          border: `1px solid ${colors.danger}`,
          borderRadius: '10px',
          padding: '14px',
          marginBottom: '20px',
          textAlign: 'left',
        }}>
          <h4 style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            margin: '0 0 8px',
            color: colors.danger,
          }}>
            <AlertTriangle size={18} />
            Recommended Revision
          </h4>

          <p style={{
            fontSize: '0.85rem',
            color: colors.danger,
            lineHeight: '1.5',
            marginBottom: '10px',
          }}>
            Your quiz performance suggests that
            these topics may benefit from more practice.
          </p>

          <ul style={{
            paddingLeft: '20px',
            margin: '0 0 12px',
            color: colors.danger,
            fontSize: '0.9rem',
            overflowWrap: 'anywhere',
          }}>
            {weakTopics.slice(0, 3).map(topic => (
              <li key={topic} style={{
                marginBottom: '5px',
              }}>
                {topic}
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={onDashboard}
            style={{
              background: 'transparent',
              border: 'none',
              padding: 0,
              color: colors.danger,
              fontWeight: 'bold',
              fontSize: '0.85rem',
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            View topic performance
          </button>
        </section>
      )}

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}>
        {actions.map(action => {
          const Icon = action.Icon;

          return (
            <button
              key={action.title}
              type="button"
              onClick={action.onClick}
              style={{
                width: '100%',
                padding: '18px 14px',
                background: action.background,
                color: action.color,
                border: action.border,
                borderRadius: '10px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                textAlign: 'left',
                boxSizing: 'border-box',
              }}
            >
              <Icon
                size={24}
                style={{ flexShrink: 0 }}
              />

              <div style={{
                flex: 1,
                minWidth: 0,
              }}>
                <div style={{
                  fontWeight: 'bold',
                  fontSize: '1rem',
                  marginBottom: '4px',
                }}>
                  {action.title}
                </div>

                <div style={{
                  fontSize: '0.8rem',
                  lineHeight: '1.4',
                }}>
                  {action.description}
                </div>
              </div>

              <ChevronRight
                size={18}
                style={{ flexShrink: 0 }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
