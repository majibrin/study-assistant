import React from 'react';
import { Flame, BookOpen, Target, AlertTriangle, CheckCircle2, BarChart3, Trophy } from 'lucide-react';
import { useTheme } from '../../ThemeContext';

const Dashboard = ({ profile, notes, onHome, onStudy }) => {
  const { colors } = useTheme();
  const cardStyle = { background: colors.surface, padding: '16px', borderRadius: '12px', border: `1px solid ${colors.border}`, marginBottom: '16px', width: '100%', boxSizing: 'border-box', textAlign: 'left', color: colors.text };
  const btnStyle = { width: '100%', padding: '16px', background: colors.primary, color: colors.primaryText, border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'block' };
  const linkBtn = { background: 'none', border: 'none', color: colors.secondary, cursor: 'pointer', marginTop: '8px', width: '100%', textAlign: 'center', fontSize: '0.95rem' };
  const tagBase = { display: 'inline-block', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold', marginRight: '6px', marginBottom: '6px' };
  const sectionTitle = { display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 'bold', marginBottom: '10px' };

  const topicStats = profile.topic_stats || {};
  const weakTopics = Object.entries(topicStats).filter(([, count]) => count >= 5).map(([t]) => t);
  const strongTopics = Object.entries(topicStats).filter(([, count]) => count >= 3 && count < 5).map(([t]) => t);
  const allTopics = Object.entries(topicStats).sort((a, b) => b[1] - a[1]);
  const scoredNotes = notes.filter(n => n.score !== null && n.score !== undefined);
  const avgScore = scoredNotes.length > 0
    ? Math.round(scoredNotes.reduce((sum, n) => sum + n.score, 0) / scoredNotes.length)
    : null;

  return (
    <>
      <h3 style={{ marginBottom: '20px', textAlign: 'center', color: colors.text }}>Your Progress</h3>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
        <div style={{ ...cardStyle, flex: 1, textAlign: 'center', marginBottom: 0 }}>
          <Flame size={28} color={colors.warningText} />
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: colors.warningText }}>{profile.streak || 0}</div>
          <div style={{ fontSize: '0.8rem', color: colors.textMuted }}>Day Streak</div>
        </div>
        <div style={{ ...cardStyle, flex: 1, textAlign: 'center', marginBottom: 0 }}>
          <BookOpen size={28} color={colors.successText} />
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: colors.successText }}>{profile.total_notes || 0}</div>
          <div style={{ fontSize: '0.8rem', color: colors.textMuted }}>Notes Studied</div>
        </div>
        <div style={{ ...cardStyle, flex: 1, textAlign: 'center', marginBottom: 0 }}>
          <Target size={28} color={colors.secondary} />
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: colors.secondary }}>{avgScore !== null ? `${avgScore}%` : '—'}</div>
          <div style={{ fontSize: '0.8rem', color: colors.textMuted }}>Avg Score</div>
        </div>
      </div>

      {weakTopics.length > 0 && (
        <div style={cardStyle}>
          <p style={{ ...sectionTitle, color: colors.danger }}><AlertTriangle size={18} /> Needs Revision</p>
          <div>
            {weakTopics.map(t => (
              <span key={t} style={{ ...tagBase, background: colors.dangerBg, color: colors.danger }}>{t}</span>
            ))}
          </div>
        </div>
      )}

      {strongTopics.length > 0 && (
        <div style={cardStyle}>
          <p style={{ ...sectionTitle, color: colors.successText }}><CheckCircle2 size={18} /> Getting Strong</p>
          <div>
            {strongTopics.map(t => (
              <span key={t} style={{ ...tagBase, background: colors.successBg, color: colors.successText }}>{t}</span>
            ))}
          </div>
        </div>
      )}

      {allTopics.length > 0 && (
        <div style={cardStyle}>
          <p style={sectionTitle}><BarChart3 size={18} /> Topics Studied</p>
          {allTopics.map(([topic, count]) => (
            <div key={topic} style={{ marginBottom: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                <span style={{ fontSize: '0.9rem' }}>{topic}</span>
                <span style={{ fontSize: '0.8rem', color: colors.textMuted }}>{count}x</span>
              </div>
              <div style={{ background: colors.trackBg, borderRadius: '4px', height: '6px' }}>
                <div style={{
                  background: colors.primary, borderRadius: '4px', height: '6px',
                  width: `${Math.min((count / Math.max(...Object.values(topicStats))) * 100, 100)}%`
                }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {scoredNotes.length > 0 && (
        <div style={cardStyle}>
          <p style={sectionTitle}><Trophy size={18} color={colors.warningText} /> Recent Quiz Scores</p>
          {scoredNotes.slice(0, 5).map(n => (
            <div key={n.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${colors.border}` }}>
              <span style={{ fontSize: '0.9rem', flex: 1 }}>{n.topic}</span>
              <span style={{
                fontWeight: 'bold', fontSize: '0.9rem',
                color: n.score >= 70 ? colors.successText : n.score >= 40 ? colors.warningText : colors.danger
              }}>{n.score}%</span>
            </div>
          ))}
        </div>
      )}

      {allTopics.length === 0 && (
        <div style={{ ...cardStyle, textAlign: 'center', color: colors.textMuted }}>
          <p>No study data yet. Start studying to see your progress!</p>
        </div>
      )}

      <button onClick={onStudy} style={btnStyle}>Start Studying</button>
      <button onClick={onHome} style={linkBtn}>Back home</button>
    </>
  );
};

export default Dashboard;
