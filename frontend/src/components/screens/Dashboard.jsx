import React from 'react';
import { Flame, BookOpen, Target, AlertTriangle, CheckCircle2, BarChart3, Trophy } from 'lucide-react';

const cardStyle = { background: '#fdfdfd', padding: '16px', borderRadius: '12px', border: '1px solid #eee', marginBottom: '16px', width: '100%', boxSizing: 'border-box', textAlign: 'left' };
const btnStyle = { width: '100%', padding: '16px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'block' };
const linkBtn = { background: 'none', border: 'none', color: '#3498db', cursor: 'pointer', marginTop: '8px', width: '100%', textAlign: 'center', fontSize: '0.95rem' };
const tagBase = { display: 'inline-block', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold', marginRight: '6px', marginBottom: '6px' };
const sectionTitle = { display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 'bold', marginBottom: '10px' };

const Dashboard = ({ profile, notes, onHome, onStudy }) => {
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
      <h3 style={{ marginBottom: '20px', textAlign: 'center' }}>Your Progress</h3>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
        <div style={{ ...cardStyle, flex: 1, textAlign: 'center', marginBottom: 0 }}>
          <Flame size={28} color="#e67e22" />
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#e67e22' }}>{profile.streak || 0}</div>
          <div style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>Day Streak</div>
        </div>
        <div style={{ ...cardStyle, flex: 1, textAlign: 'center', marginBottom: 0 }}>
          <BookOpen size={28} color="#27ae60" />
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#27ae60' }}>{profile.total_notes || 0}</div>
          <div style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>Notes Studied</div>
        </div>
        <div style={{ ...cardStyle, flex: 1, textAlign: 'center', marginBottom: 0 }}>
          <Target size={28} color="#3498db" />
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#3498db' }}>{avgScore !== null ? `${avgScore}%` : '—'}</div>
          <div style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>Avg Score</div>
        </div>
      </div>

      {weakTopics.length > 0 && (
        <div style={cardStyle}>
          <p style={{ ...sectionTitle, color: '#c0392b' }}><AlertTriangle size={18} /> Needs Revision</p>
          <div>
            {weakTopics.map(t => (
              <span key={t} style={{ ...tagBase, background: '#fdecea', color: '#c0392b' }}>{t}</span>
            ))}
          </div>
        </div>
      )}

      {strongTopics.length > 0 && (
        <div style={cardStyle}>
          <p style={{ ...sectionTitle, color: '#1e8449' }}><CheckCircle2 size={18} /> Getting Strong</p>
          <div>
            {strongTopics.map(t => (
              <span key={t} style={{ ...tagBase, background: '#d5f5e3', color: '#1e8449' }}>{t}</span>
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
                <span style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>{count}x</span>
              </div>
              <div style={{ background: '#eee', borderRadius: '4px', height: '6px' }}>
                <div style={{
                  background: '#27ae60', borderRadius: '4px', height: '6px',
                  width: `${Math.min((count / Math.max(...Object.values(topicStats))) * 100, 100)}%`
                }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {scoredNotes.length > 0 && (
        <div style={cardStyle}>
          <p style={sectionTitle}><Trophy size={18} color="#f39c12" /> Recent Quiz Scores</p>
          {scoredNotes.slice(0, 5).map(n => (
            <div key={n.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #eee' }}>
              <span style={{ fontSize: '0.9rem', flex: 1 }}>{n.topic}</span>
              <span style={{
                fontWeight: 'bold', fontSize: '0.9rem',
                color: n.score >= 70 ? '#1e8449' : n.score >= 40 ? '#f39c12' : '#c0392b'
              }}>{n.score}%</span>
            </div>
          ))}
        </div>
      )}

      {allTopics.length === 0 && (
        <div style={{ ...cardStyle, textAlign: 'center', color: '#7f8c8d' }}>
          <p>No study data yet. Start studying to see your progress!</p>
        </div>
      )}

      <button onClick={onStudy} style={btnStyle}>Start Studying</button>
      <button onClick={onHome} style={linkBtn}>Back home</button>
    </>
  );
};

export default Dashboard;
