import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound } from 'lucide-react';
import { useTheme } from '../../ThemeContext';

const Settings = ({ onChangePassword, onBack }) => {
  const { colors } = useTheme();
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const inputStyle = { width: '100%', padding: '14px', borderRadius: '8px', border: `1px solid ${colors.border}`, marginBottom: '12px', fontSize: '1rem', boxSizing: 'border-box', background: colors.inputBg, color: colors.text };
  const btnStyle = { width: '100%', padding: '16px', background: colors.primary, color: colors.primaryText, border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'block' };
  const linkBtn = { background: 'none', border: 'none', color: colors.secondary, cursor: 'pointer', marginTop: '8px', width: '100%', textAlign: 'center', fontSize: '0.95rem' };
  const pwWrap = { position: 'relative', width: '100%' };
  const eyeBtn = { position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', color: colors.textMuted };
  const sectionTitle = { display: 'flex', alignItems: 'center', gap: '8px', textAlign: 'left', fontWeight: 'bold', color: colors.text, marginBottom: '14px' };

  const handleSubmit = async () => {
    setMessage(''); setError('');
    if (!currentPw || !newPw || !confirmPw) {
      setError('All fields are required.'); return;
    }
    if (newPw !== confirmPw) {
      setError('New passwords do not match.'); return;
    }
    if (newPw.length < 6) {
      setError('New password must be at least 6 characters.'); return;
    }

    setSubmitting(true);
    try {
      await onChangePassword(currentPw, newPw);
      setMessage('Password changed successfully!');
      setCurrentPw(''); setNewPw(''); setConfirmPw('');
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to change password.');
    }
    setSubmitting(false);
  };

  return (
    <>
      <h3 style={{ marginBottom: '20px', color: colors.text }}>Settings</h3>

      <p style={sectionTitle}><KeyRound size={18} /> Change Password</p>

      {message && (
        <p style={{ padding: '10px', borderRadius: '6px', marginBottom: '12px', textAlign: 'center', background: colors.successBg, color: colors.successText }}>
          {message}
        </p>
      )}
      {error && (
        <p style={{ padding: '10px', borderRadius: '6px', marginBottom: '12px', textAlign: 'center', background: colors.dangerBg, color: colors.danger }}>
          {error}
        </p>
      )}

      <input style={inputStyle} type={showPw ? 'text' : 'password'} placeholder="Current password" value={currentPw} disabled={submitting}
        onChange={e => setCurrentPw(e.target.value)} />

      <div style={pwWrap}>
        <input style={inputStyle} type={showPw ? 'text' : 'password'} placeholder="New password" value={newPw} disabled={submitting}
          onChange={e => setNewPw(e.target.value)} />
        <button type="button" onClick={() => setShowPw(s => !s)} style={eyeBtn}>
          {showPw ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>

      <input style={inputStyle} type={showPw ? 'text' : 'password'} placeholder="Confirm new password" value={confirmPw} disabled={submitting}
        onChange={e => setConfirmPw(e.target.value)} />

      <button onClick={handleSubmit} disabled={submitting} style={{ ...btnStyle, opacity: submitting ? 0.6 : 1, cursor: submitting ? 'not-allowed' : 'pointer' }}>
        {submitting ? 'Updating...' : 'Update Password'}
      </button>
      <button onClick={onBack} disabled={submitting} style={linkBtn}>Back to Profile</button>
    </>
  );
};

export default Settings;
