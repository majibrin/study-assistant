import { useState, useEffect } from 'react';
import { Eye, EyeOff, KeyRound, UserRound } from 'lucide-react';
import { useTheme } from '../../ThemeContext';
import { useAuth } from '../../AuthContext';
import { accountAPI, getAPIError } from '../../api';

export default function Settings({
  onChangePassword,
  onBack,
}) {
  const { colors } = useTheme();
  const { authAxios, setUser } = useAuth();

  const [personal, setPersonal] = useState({
    first_name: '',
    last_name: '',
  });

  const [passwords, setPasswords] = useState({
    old_password: '',
    new_password: '',
    confirm_password: '',
  });

  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [accountLoaded, setAccountLoaded] = useState(false);

  const [accountMessage, setAccountMessage] = useState('');
  const [accountError, setAccountError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const busy = loading || saving || submitting;

  useEffect(() => {
    let active = true;

    const loadAccount = async () => {
      try {
        const { data } = await accountAPI.get(authAxios);

        if (!active) return;

        setPersonal({
          first_name: data.first_name || '',
          last_name: data.last_name || '',
        });

        setAccountLoaded(true);
      } catch (err) {
        if (active) {
          setAccountError(
            getAPIError(err, 'Could not load account.')
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAccount();

    return () => {
      active = false;
    };
  }, [authAxios]);

  const inputStyle = {
    width: '100%',
    padding: '14px',
    borderRadius: '8px',
    border: `1px solid ${colors.border}`,
    fontSize: '1rem',
    boxSizing: 'border-box',
    background: colors.inputBg,
    color: colors.text,
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '6px',
    fontSize: '0.9rem',
    color: colors.text,
    textAlign: 'left',
  };

  const btnStyle = {
    width: '100%',
    padding: '16px',
    background: colors.primary,
    color: colors.primaryText,
    border: 'none',
    borderRadius: '8px',
    fontWeight: 'bold',
    fontSize: '1rem',
    opacity: busy ? 0.6 : 1,
    cursor: busy ? 'not-allowed' : 'pointer',
  };

  const sectionTitle = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    textAlign: 'left',
    color: colors.text,
    marginTop: '24px',
    marginBottom: '14px',
  };

  const feedbackStyle = success => ({
    padding: '10px',
    borderRadius: '6px',
    marginBottom: '12px',
    textAlign: 'center',
    background: success
      ? colors.successBg
      : colors.dangerBg,
    color: success
      ? colors.successText
      : colors.danger,
  });

  const savePersonal = async event => {
    event.preventDefault();

    if (busy || !accountLoaded) return;

    setAccountError('');
    setAccountMessage('');

    const payload = {
      first_name: personal.first_name.trim(),
      last_name: personal.last_name.trim(),
    };

    if (!payload.first_name || !payload.last_name) {
      setAccountError('Both names are required.');
      return;
    }

    setSaving(true);

    try {
      const { data } = await accountAPI.update(
        authAxios,
        payload
      );

      setPersonal({
        first_name: data.first_name,
        last_name: data.last_name,
      });

      setUser(prev => ({ ...prev, ...data }));

      setAccountMessage(
        'Personal information updated successfully.'
      );
    } catch (err) {
      setAccountError(
        getAPIError(err, 'Could not update account.')
      );
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async event => {
    event.preventDefault();

    if (busy) return;

    setPasswordError('');

    const {
      old_password,
      new_password,
      confirm_password,
    } = passwords;

    if (!old_password || !new_password || !confirm_password) {
      setPasswordError('All password fields are required.');
      return;
    }

    if (new_password.length < 8) {
      setPasswordError(
        'New password must contain at least 8 characters.'
      );
      return;
    }

    if (new_password !== confirm_password) {
      setPasswordError('New passwords do not match.');
      return;
    }

    if (old_password === new_password) {
      setPasswordError(
        'New password must differ from your current password.'
      );
      return;
    }

    setSubmitting(true);

    try {
      await onChangePassword(
        old_password,
        new_password,
        confirm_password
      );
    } catch (err) {
      setPasswordError(
        getAPIError(err, 'Failed to change password.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ width: '100%' }}>
      <h3 style={{
        color: colors.text,
        textAlign: 'center',
        marginBottom: '20px',
      }}>
        Settings
      </h3>

      <h4 style={sectionTitle}>
        <UserRound size={18} />
        Personal Information
      </h4>

      {accountError && (
        <p role="alert" style={feedbackStyle(false)}>
          {accountError}
        </p>
      )}

      {accountMessage && (
        <p role="status" style={feedbackStyle(true)}>
          {accountMessage}
        </p>
      )}

      <form onSubmit={savePersonal} aria-busy={saving}>
        {[
          ['first_name', 'First name', 'given-name'],
          ['last_name', 'Last name', 'family-name'],
        ].map(([name, label, autocomplete]) => (
          <div key={name} style={{ marginBottom: '14px' }}>
            <label htmlFor={name} style={labelStyle}>
              {label}
            </label>

            <input
              id={name}
              name={name}
              style={inputStyle}
              value={personal[name]}
              autoComplete={autocomplete}
              maxLength={150}
              disabled={busy || !accountLoaded}
              required
              onChange={e => {
                setPersonal(prev => ({
                  ...prev,
                  [name]: e.target.value,
                }));
                setAccountMessage('');
                setAccountError('');
              }}
            />
          </div>
        ))}

        <button
          type="submit"
          disabled={busy || !accountLoaded}
          style={btnStyle}
        >
          {loading
            ? 'Loading...'
            : saving
              ? 'Saving...'
              : 'Save Personal Information'}
        </button>
      </form>

      <h4 style={sectionTitle}>
        <KeyRound size={18} />
        Change Password
      </h4>

      {passwordError && (
        <p role="alert" style={feedbackStyle(false)}>
          {passwordError}
        </p>
      )}

      <form
        onSubmit={changePassword}
        aria-busy={submitting}
      >
        {[
          ['old_password', 'Current password'],
          ['new_password', 'New password'],
          ['confirm_password', 'Confirm new password'],
        ].map(([name, label]) => (
          <div key={name} style={{ marginBottom: '14px' }}>
            <label htmlFor={name} style={labelStyle}>
              {label}
            </label>

            <input
              id={name}
              name={name}
              type={showPw ? 'text' : 'password'}
              style={inputStyle}
              value={passwords[name]}
              autoComplete={
                name === 'old_password'
                  ? 'current-password'
                  : 'new-password'
              }
              minLength={
                name === 'old_password' ? undefined : 8
              }
              disabled={busy}
              required
              onChange={e => {
                setPasswords(prev => ({
                  ...prev,
                  [name]: e.target.value,
                }));
                setPasswordError('');
              }}
            />
          </div>
        ))}

        <button
          type="button"
          disabled={busy}
          aria-pressed={showPw}
          onClick={() => setShowPw(prev => !prev)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'none',
            border: 'none',
            color: colors.textMuted,
            cursor: 'pointer',
            marginBottom: '16px',
          }}
        >
          {showPw
            ? <EyeOff size={18} />
            : <Eye size={18} />}
          {showPw ? 'Hide passwords' : 'Show passwords'}
        </button>

        <p style={{
          fontSize: '0.85rem',
          color: colors.textMuted,
          marginBottom: '16px',
        }}>
          Changing your password will sign you out.
          You will need to log in with your new password.
        </p>

        <button
          type="submit"
          disabled={busy}
          style={btnStyle}
        >
          {submitting ? 'Updating...' : 'Update Password'}
        </button>
      </form>

      <button
        type="button"
        onClick={onBack}
        disabled={busy}
        style={{
          width: '100%',
          background: 'none',
          border: 'none',
          color: colors.secondary,
          cursor: 'pointer',
          marginTop: '16px',
          padding: '12px',
        }}
      >
        Back to Profile
      </button>
    </div>
  );
}
