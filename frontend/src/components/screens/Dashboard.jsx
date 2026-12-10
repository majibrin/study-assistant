import {
  Flame,
  BookOpen,
  Target,
  AlertTriangle,
  CheckCircle2,
  BarChart3,
  Trophy,
} from 'lucide-react';

import { useTheme } from '../../ThemeContext';

const WEAK_THRESHOLD = 50;
const STRONG_THRESHOLD = 70;

export default function Dashboard({
  profile,
  notes = [],
  onHome,
  onStudy,
}) {
  const { colors } = useTheme();

  const topicStats = profile.topic_stats || {};
  const topicPerformance = profile.topic_performance || {};

  const allTopics = Object.entries(topicStats)
    .sort((a, b) => b[1] - a[1]);

  const assessedTopics = Object.entries(topicPerformance)
    .filter(([, data]) =>
      data.attempts > 0 &&
      Number.isFinite(data.average_score)
    );

  const weakTopics = assessedTopics
    .filter(([, data]) =>
      data.average_score < WEAK_THRESHOLD
    )
    .sort((a, b) =>
      a[1].average_score - b[1].average_score
    );

  const strongTopics = assessedTopics
    .filter(([, data]) =>
      data.average_score >= STRONG_THRESHOLD
    )
    .sort((a, b) =>
      b[1].average_score - a[1].average_score
    );

  const developingTopics = assessedTopics
    .filter(([, data]) =>
      data.average_score >= WEAK_THRESHOLD &&
      data.average_score < STRONG_THRESHOLD
    );

  const totals = assessedTopics.reduce(
    (acc, [, data]) => ({
      correct: acc.correct + (data.correct_answers || 0),
      questions: acc.questions + (data.total_questions || 0),
      attempts: acc.attempts + (data.attempts || 0),
    }),
    {
      correct: 0,
      questions: 0,
      attempts: 0,
    }
  );

  const avgScore = totals.questions > 0
    ? Math.round(totals.correct / totals.questions * 100)
    : null;

  const scoredNotes = notes.filter(note =>
    Number.isFinite(note.score)
  );

  const maxTopicCount = Math.max(
    1,
    ...Object.values(topicStats)
  );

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
    marginBottom: '14px',
    fontSize: '1rem',
  };

  const metrics = [
    {
      label: 'Day Streak',
      value: profile.streak || 0,
      Icon: Flame,
      color: colors.warningText,
    },
    {
      label: 'Notes Studied',
      value: profile.total_notes || 0,
      Icon: BookOpen,
      color: colors.successText,
    },
    {
      label: 'Quizzes Completed',
      value: totals.attempts,
      Icon: Trophy,
      color: colors.secondary,
    },
    {
      label: 'Overall Accuracy',
      value: avgScore != null ? `${avgScore}%` : '—',
      Icon: Target,
      color: colors.secondary,
    },
  ];

  const performanceSections = [
    {
      title: 'Needs Revision',
      topics: weakTopics,
      Icon: AlertTriangle,
      color: colors.danger,
    },
    {
      title: 'Developing Understanding',
      topics: developingTopics,
      Icon: BookOpen,
      color: colors.warningText,
    },
    {
      title: 'Strong Performance',
      topics: strongTopics,
      Icon: CheckCircle2,
      color: colors.successText,
    },
  ];

  const renderBar = (value, color, label) => {
    const percentage = Math.max(
      0,
      Math.min(value, 100)
    );

    return (
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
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
          width: `${percentage}%`,
        }} />
      </div>
    );
  };

  return (
    <div style={{ width: '100%' }}>
      <h3 style={{
        marginBottom: '6px',
        textAlign: 'center',
        color: colors.text,
      }}>
        Your Progress
      </h3>

      <p style={{
        color: colors.textMuted,
        fontSize: '0.9rem',
        textAlign: 'center',
        marginBottom: '20px',
      }}>
        Track your study activity and quiz performance.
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
              textAlign: 'center',
              marginBottom: 0,
              minWidth: 0,
            }}
          >
            <Icon size={26} color={color} />

            <div style={{
              fontSize: '1.5rem',
              fontWeight: 'bold',
              color,
              margin: '6px 0',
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

      {performanceSections.map(
        ({ title, topics, Icon, color }) =>
          topics.length > 0 && (
            <section key={title} style={cardStyle}>
              <h4 style={{
                ...sectionTitle,
                color,
              }}>
                <Icon size={18} />
                {title}
              </h4>

              {topics.map(([topic, data]) => (
                <div
                  key={topic}
                  style={{ marginBottom: '14px' }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '10px',
                    marginBottom: '6px',
                    fontSize: '0.9rem',
                  }}>
                    <span style={{
                      overflowWrap: 'anywhere',
                    }}>
                      {topic}
                    </span>

                    <strong style={{ color }}>
                      {Math.round(data.average_score)}%
                    </strong>
                  </div>

                  {renderBar(
                    data.average_score,
                    color,
                    `${topic} quiz performance`
                  )}

                  <p style={{
                    fontSize: '0.75rem',
                    color: colors.textMuted,
                    marginTop: '5px',
                  }}>
                    {data.attempts} quiz{' '}
                    {data.attempts === 1
                      ? 'attempt'
                      : 'attempts'}
                  </p>
                </div>
              ))}
            </section>
          )
      )}

      {assessedTopics.length === 0 && (
        <section style={cardStyle}>
          <h4 style={sectionTitle}>
            <Target size={18} />
            Topic Performance
          </h4>

          <p style={{
            color: colors.textMuted,
            fontSize: '0.9rem',
            lineHeight: '1.5',
          }}>
            Complete practice quizzes to discover
            which topics you understand well and
            which need further revision.
          </p>
        </section>
      )}

      {allTopics.length > 0 && (
        <section style={cardStyle}>
          <h4 style={sectionTitle}>
            <BarChart3 size={18} />
            Topics Studied
          </h4>

          {allTopics.map(([topic, count]) => (
            <div
              key={topic}
              style={{ marginBottom: '12px' }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '10px',
                marginBottom: '6px',
              }}>
                <span style={{
                  fontSize: '0.9rem',
                  overflowWrap: 'anywhere',
                }}>
                  {topic}
                </span>

                <span style={{
                  fontSize: '0.8rem',
                  color: colors.textMuted,
                  flexShrink: 0,
                }}>
                  {count}x
                </span>
              </div>

              {renderBar(
                count / maxTopicCount * 100,
                colors.primary,
                `${topic} relative study frequency`
              )}
            </div>
          ))}
        </section>
      )}

      {scoredNotes.length > 0 && (
        <section style={cardStyle}>
          <h4 style={sectionTitle}>
            <Trophy
              size={18}
              color={colors.warningText}
            />
            Recent Study Scores
          </h4>

          {scoredNotes.slice(0, 5).map(note => (
            <div
              key={note.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '12px',
                padding: '10px 0',
                borderBottom: `1px solid ${colors.border}`,
              }}
            >
              <span style={{
                fontSize: '0.9rem',
                flex: 1,
                overflowWrap: 'anywhere',
              }}>
                {note.topic || 'Untitled Study'}
              </span>

              <strong style={{
                fontSize: '0.9rem',
                color: note.score >= STRONG_THRESHOLD
                  ? colors.successText
                  : note.score >= WEAK_THRESHOLD
                    ? colors.warningText
                    : colors.danger,
              }}>
                {note.score}%
              </strong>
            </div>
          ))}
        </section>
      )}

      {allTopics.length === 0 && (
        <div style={{
          ...cardStyle,
          textAlign: 'center',
          color: colors.textMuted,
        }}>
          <BookOpen size={30} />

          <p>
            No study activity yet.
            Start studying to track your progress.
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={onStudy}
        style={btnStyle}
      >
        Start Studying
      </button>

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
