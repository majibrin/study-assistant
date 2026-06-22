import React from 'react';
import { Users, BookOpen, Target, TrendingUp, Activity, Hash } from 'lucide-react';
import { useTheme } from '../../ThemeContext';

const AdminDashboard = ({ data, onHome }) => {
  const { colors } = useTheme();
  const cardStyle = { background: colors.surface, padding: '16px', borderRadius: '12px', border: `1px solid ${colors.border}`, marginBottom: '16px', width: '100%', boxSizing: 'border-box', textAlign: 'left', color: colors.text };
  const linkBtn = { background: 'none', border: 'none', color: colors.secondary, cursor: 'pointer', marginTop: '8px', width: '100%', textAlign: 'center', fontSize: '0.95rem' };
  const sectionTitle = { display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 'bold', marginBottom: '10px' };

  if (!data) {
    return <p style={{ textAlign: 'center', color: colors.textMuted }}>Loading analytics...</p>;
  }

  const maxSignup = Math.max(...Object.values(data.signups_by_day || {}), 1);

  return (
    <>
      <h3 style={{ marginBottom: '20px', textAlign: 'center', color: colors.text }}>Admin Analytics</h3>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
        <div style={{ ...cardStyle, flex: 1, textAlign: 'center', marginBottom: 0 }}>
          <Users size={26} color={colors.secondary} />
          <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: colors.secondary }}>{data.total_users}</div>
          <div style={{ fontSize: '0.75rem', color: colors.textMuted }}>Total Users</div>
        </div>
        <div style={{ ...cardStyle, flex: 1, textAlign: 'center', marginBottom: 0 }}>
          <BookOpen size={26} color={colors.primary} />
          <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: colors.primary }}>{data.total_notes}</div>
          <div style={{ fontSize: '0.75rem', color: colors.textMuted }}>Notes Created</div>
        </div>
        <div style={{ ...cardStyle, flex: 1, textAlign: 'center', marginBottom: 0 }}>
          <Target size={26} color={colors.warningText} />
          <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: colors.warningText }}>{data.avg_score !== null ? `${data.avg_score}%` : '—'}</div>
          <div style={{ fontSize: '0.75rem', color: colors.textMuted }}>Avg Quiz Score</div>
        </div>
      </div>

      <div style={cardStyle}>
        <p style={sectionTitle}><Activity size={18} /> Activity</p>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
          <span>Active today</span><strong>{data.active_today}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
          <span>Active last 7 days</span><strong>{data.active_week}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
          <span>New signups (7 days)</span><strong>{data.new_users_week}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
          <span>Quizzes submitted</span><strong>{data.total_quizzes}</strong>
        </div>
      </div>

      {Object.keys(data.signups_by_day || {}).length > 0 && (
        <div style={cardStyle}>
          <p style={sectionTitle}><TrendingUp size={18} /> Signups (Last 7 Days)</p>
          {Object.entries(data.signups_by_day).sort().map(([day, count]) => (
            <div key={day} style={{ marginBottom: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '2px' }}>
                <span>{day}</span><span>{count}</span>
              </div>
              <div style={{ background: colors.trackBg, borderRadius: '4px', height: '6px' }}>
                <div style={{ background: colors.secondary, borderRadius: '4px', height: '6px', width: `${(count / maxSignup) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {data.top_topics && data.top_topics.length > 0 && (
        <div style={cardStyle}>
          <p style={sectionTitle}><Hash size={18} /> Top Topics (Platform-wide)</p>
          {data.top_topics.map(([topic, count]) => (
            <div key={topic} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: `1px solid ${colors.border}` }}>
              <span style={{ fontSize: '0.9rem' }}>{topic}</span>
              <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{count}x</span>
            </div>
          ))}
        </div>
      )}

      <button onClick={onHome} style={linkBtn}>Back home</button>
    </>
  );
};

export default AdminDashboard;
