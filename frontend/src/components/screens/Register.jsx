import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useTheme } from '../../ThemeContext';

const Register = ({ form, onChange, onSubmit, onLoginLink, error }) => {
  const { colors } = useTheme();
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const inputStyle = { width: '100%', padding: '14px', borderRadius: '8px', border: `1px solid ${colors.border}`, marginBottom: '12px', fontSize: '1rem', boxSizing: 'border-box', background: colors.inputBg, color: colors.text };
  const btnStyle = { width: '100%', padding: '16px', background: colors.primary, color: colors.primaryText, border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'block' };
  const linkBtn = { background: 'none', border: 'none', color: colors.secondary, cursor: 'pointer', marginTop: '8px', width: '100%', textAlign: 'center', fontSize: '0.95rem' };
  const errorStyle = { color: colors.danger, background: colors.dangerBg, padding: '10px', borderRadius: '6px', marginBottom: '12px', textAlign: 'center' };
  const pwWrap = { position: 'relative', width: '100%' };
  const eyeBtn = { position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', color: colors.textMuted };

  const handleClick = async () => {
    setSubmitting(true);
    await onSubmit();
    setSubmitting(false);
  };

  return (
    <>
      <h3 style={{ marginBottom: '20px', color: colors.text }}>Create Account</h3>
      {error && <p style={errorStyle}>{error}</p>}
      <input style={inputStyle} placeholder="Username" value={form.username} disabled={submitting}
        onChange={e => onChange('username', e.target.value)} />
      <input style={inputStyle} placeholder="Email" value={form.email} disabled={submitting}
        onChange={e => onChange('email', e.target.value)} />
      <div style={pwWrap}>
        <input style={inputStyle} type={showPw ? 'text' : 'password'} placeholder="Password" value={form.password} disabled={submitting}
          onChange={e => onChange('password', e.target.value)} />
        <button type="button" onClick={() => setShowPw(s => !s)} style={eyeBtn}>
          {showPw ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>
      <button onClick={handleClick} disabled={submitting} style={{ ...btnStyle, opacity: submitting ? 0.6 : 1, cursor: submitting ? 'not-allowed' : 'pointer' }}>
        {submitting ? 'Creating account...' : 'Register'}
      </button>
      <button onClick={onLoginLink} disabled={submitting} style={linkBtn}>Already have an account? Login</button>
    </>
  );
};

export default Register;
