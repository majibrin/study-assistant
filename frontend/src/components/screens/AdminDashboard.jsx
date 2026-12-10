import {
  Users,
  BookOpen,
  Target,
  TrendingUp,
  Activity,
  Hash,
  ClipboardCheck,
} from 'lucide-react';

import { useTheme } from '../../ThemeContext';

export default function AdminDashboard({
  data,
  onHome,
}) {
  const { colors } = useTheme();

  const cardStyle = {
    background: colors.surface,
    padding: '16px',
    borderRadius: '12px',
    border: `1px solid ${colors.border}`,
    marginBottom: '16px',
    width: '100%',
    boxSizing: 'border-box',
    textAlign: 'left',
    color: colors.text,
  };

  const linkBtn = {
    background: 'none',
    border: 'none',
    color: colors.secondary,
    cursor: 'pointer',
    marginTop: '12px',
    width: '100%',
    textAlign: 'center',
    fontSize: '0.95rem',
  };

  const sectionTitle = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontWeight: 'bold',
    fontSize: '1rem',
    marginBottom: '14px',
  };

  const formatNumber = value =>
    Number.isFinite(value)
      ? value.toLocaleString('en-NG')
      : '—';

  const formatDate = value => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString('en-NG', {
      day: 'numeric',
      month: 'short',
      timeZone: 'Africa/Lagos',
    });
  };

  if (!data) {
    return (
      <div style={{ width: '100%' }}>
        <p
          role="status"
          style={{
            textAlign: 'center',
            color: colors.textMuted,
          }}
        >
          Analytics are currently unavailable.
        </p>

        <button
          type="button"
          onClick={onHome}
          style={linkBtn}
        >
          Back home
        </button>
      </div>
    );
  }

  const signups = Object.entries(
    data.signups_by_day || {}
  ).sort(([a], [b]) => a.localeCompare(b));

  const topTopics = [...(data.top_topics || [])]
    .sort((a, b) => b[1] - a[1]);

  const maxSignup = Math.max(
    1,
    ...signups.map(([, count]) => count)
  );

  const maxTopicCount = Math.max(
    1,
    ...topTopics.map(([, count]) => count)
  );

  const metrics = [
    {
      label: 'Total Users',
      value: formatNumber(data.total_users),
      Icon: Users,
      color: colors.secondary,
    },
    {
      label: 'Notes Created',
      value: formatNumber(data.total_notes),
      Icon: BookOpen,
      color: colors.primary,
    },
    {
      label: 'Quizzes Submitted',
      value: formatNumber(data.total_quizzes),
      Icon: ClipboardCheck,
      color: colors.successText,
    },
    {
      label: 'Average Quiz Score',
      value: Number.isFinite(data.avg_score)
        ? `${Math.round(data.avg_score)}%`
        : '—',
      Icon: Target,
      color: colors.warningText,
    },
  ];

  const activity = [
    {
      label: 'Active today',
      value: data.active_today,
    },
    {
      label: 'Active in the last 7 days',
      value: data.active_week,
    },
    {
      label: 'New signups in the last 7 days',
      value: data.new_users_week,
    },
  ];

  const renderBar = (count, maximum, color) => (
    <div
      aria-hidden="true"
      style={{
        background: colors.trackBg,
        borderRadius: '6px',
        height: '7px',
        overflow: 'hidden',
      }}
    >
      <div style={{
        background: color,
        borderRadius: '6px',
        height: '100%',
        width: `${Math.max(
          0,
          Math.min(count / maximum * 100, 100)
        )}%`,
      }} />
    </div>
  );

  return (
    <div style={{ width: '100%' }}>
      <h3 style={{
        marginBottom: '6px',
        textAlign: 'center',
        color: colors.text,
      }}>
        Admin Analytics
      </h3>

      <p style={{
        textAlign: 'center',
        color: colors.textMuted,
        fontSize: '0.9rem',
        marginBottom: '20px',
      }}>
        Monitor platform usage and learning activity.
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        gap: '10px',
        marginBottom: '20px',
      }}>
        {metrics.map(({ label, value, Icon, color }) => (
          <div
            key={label}
            style={{
              ...cardStyle,
              marginBottom: 0,
              textAlign: 'center',
              minWidth: 0,
            }}
          >
            <Icon size={26} color={color} />

            <div style={{
              fontSize: '1.5rem',
              fontWeight: 'bold',
              color,
              margin: '6px 0',
              overflowWrap: 'anywhere',
            }}>
              {value}
            </div>

            <div style={{
              fontSize: '0.8rem',
              color: colors.textMuted,
            }}>
              {label}
            </div>
          </div>
        ))}
      </div>

      <section style={cardStyle}>
        <h4 style={sectionTitle}>
          <Activity size={18} />
          User Activity
        </h4>

        {activity.map(({ label, value }) => (
          <div
            key={label}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
              padding: '10px 0',
              borderBottom: `1px solid ${colors.border}`,
              fontSize: '0.9rem',
            }}
          >
            <span>{label}</span>
            <strong>{formatNumber(value)}</strong>
          </div>
        ))}
      </section>

      <section style={cardStyle}>
        <h4 style={sectionTitle}>
          <TrendingUp size={18} />
          Signups — Last 7 Days
        </h4>

        {signups.length === 0 ? (
          <p style={{
            color: colors.textMuted,
            fontSize: '0.85rem',
          }}>
            No signup data available.
          </p>
        ) : (
          signups.map(([day, count]) => (
            <div
              key={day}
              style={{ marginBottom: '12px' }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '10px',
                fontSize: '0.85rem',
                marginBottom: '6px',
              }}>
                <span>{formatDate(day)}</span>
                <strong>{formatNumber(count)}</strong>
              </div>

              {renderBar(
                count,
                maxSignup,
                colors.secondary
              )}
            </div>
          ))
        )}
      </section>

      <section style={cardStyle}>
        <h4 style={sectionTitle}>
          <Hash size={18} />
          Top Topics
        </h4>

        <p style={{
          color: colors.textMuted,
          fontSize: '0.8rem',
          marginBottom: '16px',
        }}>
          Most frequently studied topics across the platform.
        </p>

        {topTopics.length === 0 ? (
          <p style={{
            color: colors.textMuted,
            fontSize: '0.85rem',
          }}>
            No topic data available.
          </p>
        ) : (
          topTopics.map(([topic, count]) => (
            <div
              key={topic}
              style={{ marginBottom: '14px' }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '12px',
                marginBottom: '6px',
              }}>
                <span style={{
                  fontSize: '0.9rem',
                  overflowWrap: 'anywhere',
                }}>
                  {topic}
                </span>

                <strong style={{
                  fontSize: '0.85rem',
                  flexShrink: 0,
                }}>
                  {formatNumber(count)}x
                </strong>
              </div>

              {renderBar(
                count,
                maxTopicCount,
                colors.primary
              )}
            </div>
          ))
        )}
      </section>

      <button
        type="button"
        onClick={onHome}
        style={linkBtn}
      >
        Back home
      </button>
    </div>
  );
}
