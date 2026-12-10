import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useTheme } from '../../ThemeContext';

export default function Login({
  form,
  onChange,
  onSubmit,
  onRegisterLink,
  error,
  loading = false,
}) {
  const { colors } = useTheme();
  const [showPassword, setShowPassword] = useState(false);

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
    fontWeight: 500,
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
    cursor: loading ? 'not-allowed' : 'pointer',
    fontWeight: 'bold',
    fontSize: '1rem',
    opacity: loading ? 0.6 : 1,
  };

  const linkStyle = {
    background: 'none',
    border: 'none',
    color: colors.secondary,
    cursor: loading ? 'not-allowed' : 'pointer',
    marginTop: '12px',
    width: '100%',
    fontSize: '0.95rem',
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    await onSubmit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{ width: '100%' }}
      aria-busy={loading}
    >
      <h3 style={{
        marginBottom: '20px',
        color: colors.text,
      }}>
        Welcome Back
      </h3>

      {error && (
        <p
          role="alert"
          style={{
            color: colors.danger,
            background: colors.dangerBg,
            padding: '10px',
            borderRadius: '6px',
            marginBottom: '12px',
            textAlign: 'center',
          }}
        >
          {error}
        </p>
      )}

      <div style={{ marginBottom: '16px' }}>
        <label htmlFor="login-identifier" style={labelStyle}>
          Username, email or phone number
        </label>

        <input
          id="login-identifier"
          name="identifier"
          type="text"
          style={inputStyle}
          placeholder="Enter your login details"
          value={form.identifier}
          onChange={event =>
            onChange('identifier', event.target.value)
          }
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={254}
          disabled={loading}
          required
        />
      </div>

      <div style={{ marginBottom: '20px' }}>
        <label htmlFor="login-password" style={labelStyle}>
          Password
        </label>

        <div style={{ position: 'relative' }}>
          <input
            id="login-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            style={{
              ...inputStyle,
              paddingRight: '48px',
            }}
            placeholder="Enter your password"
            value={form.password}
            onChange={event =>
              onChange('password', event.target.value)
            }
            autoComplete="current-password"
            disabled={loading}
            required
          />

          <button
            type="button"
            onClick={() => setShowPassword(prev => !prev)}
            aria-label={
              showPassword ? 'Hide password' : 'Show password'
            }
            disabled={loading}
            style={{
              position: 'absolute',
              right: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              color: colors.textMuted,
              padding: 0,
            }}
          >
            {showPassword
              ? <EyeOff size={20} />
              : <Eye size={20} />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        style={btnStyle}
      >
        {loading ? 'Logging in...' : 'Login'}
      </button>

      <button
        type="button"
        onClick={onRegisterLink}
        disabled={loading}
        style={linkStyle}
      >
        No account? Register
      </button>
    </form>
  );
}
