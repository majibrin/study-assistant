import React from 'react';
import { Flame, AlertTriangle } from 'lucide-react';
import { useTheme } from '../../ThemeContext';

const Home = ({ onStudy, onLibrary, onDashboard, profile, weakTopics }) => {
  const { colors } = useTheme();
  const btnStyle = { width: '100%', padding: '16px', background: colors.primary, color: colors.primaryText, border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'block' };

  return (
    <>
      {profile.streak > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: colors.warningBg, border: `1px solid ${colors.warningText}`, borderRadius: '10px', padding: '12px', marginBottom: '16px' }}>
          <Flame size={20} color={colors.warningText} />
          <span style={{ fontWeight: 'bold', color: colors.warningText }}>{profile.streak} day streak! Keep it up.</span>
        </div>
      )}
      {weakTopics.length > 0 && (
        <div style={{ background: colors.dangerBg, border: `1px solid ${colors.danger}`, borderRadius: '10px', padding: '12px', marginBottom: '16px', textAlign: 'left' }}>
          <p style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: 0, fontWeight: 'bold', color: colors.danger, marginBottom: '6px' }}>
            <AlertTriangle size={16} /> Revisit these topics:
          </p>
          <p style={{ margin: 0, fontSize: '0.9rem', color: colors.danger }}>{weakTopics.join(', ')}</p>
        </div>
      )}
      <h3 style={{ marginBottom: '20px', color: colors.text }}>What are you studying today?</h3>
      <button onClick={onStudy} style={btnStyle}>Start Studying</button>
      <button onClick={onDashboard} style={{ ...btnStyle, background: colors.secondary, color: colors.secondaryText, marginTop: '12px' }}>My Progress</button>
      <button onClick={onLibrary} style={{ ...btnStyle, background: colors.surfaceAlt, color: colors.text, border: `1px solid ${colors.border}`, marginTop: '12px' }}>View Library</button>
    </>
  );
};

export default Home;
