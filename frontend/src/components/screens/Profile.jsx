import React, { useState } from 'react';
import { Monitor, Sun, Moon, ChevronDown, LogOut, ShieldCheck, Settings as SettingsIcon } from 'lucide-react';
import { useTheme } from '../../ThemeContext';
import Avatar from '../Avatar';

const Profile = ({ profile, onChange, onSave, onSkip, onLogout, message, isNewUser, isStaff, onAdmin, onSettings, onAvatarUpload }) => {
  const { colors, preference, setPreference } = useTheme();
  const [saving, setSaving] = useState(false);

  const inputStyle = { width: '100%', padding: '14px', borderRadius: '8px', border: `1px solid ${colors.border}`, marginBottom: '12px', fontSize: '1rem', boxSizing: 'border-box', background: colors.inputBg, color: colors.text };
  const selectStyle = { ...inputStyle, appearance: 'none', WebkitAppearance: 'none', MozAppearance: 'none', paddingRight: '40px', cursor: 'pointer', background: colors.surfaceAlt, border: `1.5px solid ${colors.borderStrong}` };
  const selectWrap = { position: 'relative', width: '100%' };
  const selectChevron = { position: 'absolute', right: '14px', top: '14px', pointerEvents: 'none', color: colors.textMuted };
  const btnStyle = { width: '100%', padding: '16px', background: colors.primary, color: colors.primaryText, border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'block' };
  const linkBtn = { background: 'none', border: 'none', color: colors.secondary, cursor: 'pointer', marginTop: '8px', width: '100%', textAlign: 'center', fontSize: '0.95rem' };
  const labelStyle = { textAlign: 'left', fontSize: '0.85rem', color: colors.textMuted, marginBottom: '4px', marginTop: '4px', display: 'block' };
  const sectionTitle = { textAlign: 'left', fontWeight: 'bold', color: colors.text, marginBottom: '10px', marginTop: '4px' };
  const actionBtnStyle = {
    width: '100%', padding: '12px', background: 'transparent',
    border: `1.5px solid ${colors.border}`, borderRadius: '8px', cursor: 'pointer',
    fontWeight: 'bold', fontSize: '0.95rem', display: 'flex', alignItems: 'center',
    justifyContent: 'center', gap: '8px', marginBottom: '10px', color: colors.text
  };
  const logoutBtnStyle = { ...actionBtnStyle, color: colors.danger, border: `1.5px solid ${colors.danger}` };
  const adminBtnStyle = { ...actionBtnStyle, color: colors.secondary, border: `1.5px solid ${colors.secondary}` };

  const handleSave = async () => {
    setSaving(true);
    await onSave();
    setSaving(false);
  };

  const themeOptionStyle = (active) => ({
    flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
    padding: '12px 8px', borderRadius: '10px', cursor: 'pointer',
    border: active ? `2px solid ${colors.primary}` : `1.5px solid ${colors.border}`,
    background: active ? colors.successBg : colors.surfaceAlt,
    color: active ? colors.successText : colors.text,
    fontSize: '0.8rem', fontWeight: active ? 'bold' : 'normal'
  });

  return (
    <>
      <h3 style={{ marginBottom: '5px', color: colors.text }}>{isNewUser ? 'Welcome to Thinkora!' : 'Your Profile'}</h3>
      <p style={{ color: colors.textMuted, fontSize: '0.9rem', marginBottom: '16px', textAlign: 'center' }}>
        {isNewUser ? 'Tell us a bit about yourself so we can personalize your study experience.' : 'This helps Thinkora personalize explanations for you.'}
      </p>

      {!isNewUser && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '16px' }}>
          <Avatar avatarUrl={profile.avatar_url} username={profile.username} size={88} editable onUploaded={onAvatarUpload} />
          <p style={{ fontWeight: 'bold', color: colors.text, marginTop: '10px', marginBottom: '2px' }}>{profile.username}</p>
          <p style={{ color: colors.textMuted, fontSize: '0.85rem', margin: 0 }}>{profile.email}</p>
        </div>
      )}

      {!isNewUser && (
        <button onClick={onLogout} disabled={saving} style={logoutBtnStyle}>
          <LogOut size={18} /> Logout
        </button>
      )}

      {!isNewUser && (
        <button onClick={onSettings} disabled={saving} style={actionBtnStyle}>
          <SettingsIcon size={18} /> Settings
        </button>
      )}

      {!isNewUser && isStaff && (
        <button onClick={onAdmin} disabled={saving} style={{ ...adminBtnStyle, marginBottom: '24px' }}>
          <ShieldCheck size={18} /> Admin Analytics
        </button>
      )}

      {message && (
        <p style={{ padding: '10px', borderRadius: '6px', marginBottom: '12px', textAlign: 'center',
          background: message === 'Profile saved!' ? colors.successBg : colors.dangerBg,
          color: message === 'Profile saved!' ? colors.successText : colors.danger }}>
          {message}
        </p>
      )}

      <p style={sectionTitle}>Appearance</p>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <div style={themeOptionStyle(preference === 'system')} onClick={() => setPreference('system')}>
          <Monitor size={20} /><span>System</span>
        </div>
        <div style={themeOptionStyle(preference === 'light')} onClick={() => setPreference('light')}>
          <Sun size={20} /><span>Light</span>
        </div>
        <div style={themeOptionStyle(preference === 'dark')} onClick={() => setPreference('dark')}>
          <Moon size={20} /><span>Dark</span>
        </div>
      </div>

      <p style={sectionTitle}>Personal Details</p>
      <input style={inputStyle} placeholder="University (e.g. GSU, UNILAG)" value={profile.university} disabled={saving}
        onChange={e => onChange('university', e.target.value)} />
      <input style={inputStyle} placeholder="Department (e.g. Computer Science)" value={profile.department} disabled={saving}
        onChange={e => onChange('department', e.target.value)} />
      <input style={inputStyle} placeholder="City (e.g. Gombe, Lagos)" value={profile.city} disabled={saving}
        onChange={e => onChange('city', e.target.value)} />

      <span style={labelStyle}>Explanation style — always in English, with cultural references from your chosen language</span>
      <div style={selectWrap}>
        <select style={selectStyle} value={profile.language} disabled={saving} onChange={e => onChange('language', e.target.value)}>
          <option value="english">English (neutral)</option>
          <option value="pidgin">English + Pidgin flavour</option>
          <option value="hausa">English + Hausa references</option>
          <option value="yoruba">English + Yoruba references</option>
          <option value="igbo">English + Igbo references</option>
        </select>
        <ChevronDown size={18} style={selectChevron} />
      </div>

      <span style={labelStyle}>Academic level</span>
      <div style={selectWrap}>
        <select style={selectStyle} value={profile.level} disabled={saving} onChange={e => onChange('level', e.target.value)}>
          <option value="">Select Level</option>
          <option value="100">100 Level</option>
          <option value="200">200 Level</option>
          <option value="300">300 Level</option>
          <option value="400">400 Level</option>
          <option value="500">500 Level</option>
          <option value="600">600 Level</option>
        </select>
        <ChevronDown size={18} style={selectChevron} />
      </div>

      <span style={labelStyle}>Study goal</span>
      <div style={selectWrap}>
        <select style={selectStyle} value={profile.study_goal} disabled={saving} onChange={e => onChange('study_goal', e.target.value)}>
          <option value="">Select Study Goal</option>
          <option value="pass">Pass Exams</option>
          <option value="deep">Deep Understanding</option>
          <option value="both">Both</option>
        </select>
        <ChevronDown size={18} style={selectChevron} />
      </div>

      <span style={labelStyle}>Exam focus</span>
      <div style={selectWrap}>
        <select style={selectStyle} value={profile.exam_focus} disabled={saving} onChange={e => onChange('exam_focus', e.target.value)}>
          <option value="">Select Exam Focus</option>
          <option value="waec">WAEC</option>
          <option value="jamb">JAMB</option>
          <option value="university">University Exams</option>
          <option value="professional">Professional Certs</option>
        </select>
        <ChevronDown size={18} style={selectChevron} />
      </div>

      <button onClick={handleSave} disabled={saving} style={{ ...btnStyle, marginTop: '16px', opacity: saving ? 0.6 : 1, cursor: saving ? 'not-allowed' : 'pointer' }}>
        {saving ? 'Saving...' : 'Save Profile'}
      </button>
      {isNewUser && (
        <button onClick={onSkip} disabled={saving} style={linkBtn}>Skip for now</button>
      )}
    </>
  );
};

export default Profile;
