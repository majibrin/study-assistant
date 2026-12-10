import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useTheme } from '../../ThemeContext';

export default function Register({
  form,
  onChange,
  onSubmit,
  onLoginLink,
  error,
  loading = false,
}) {
  const { colors } = useTheme();

  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [validationError, setValidationError] = useState('');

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
    fontWeight: '500',
    color: colors.text,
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
    opacity: loading ? 0.6 : 1,
    cursor: loading ? 'not-allowed' : 'pointer',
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

  const errorStyle = {
    color: colors.danger,
    background: colors.dangerBg,
    padding: '10px',
    borderRadius: '6px',
    marginBottom: '12px',
    textAlign: 'center',
  };

  const eyeBtn = {
    position: 'absolute',
    right: '14px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    color: colors.textMuted,
  };

  const fields = [
    {
      name: 'first_name',
      label: 'First name',
      autoComplete: 'given-name',
      maxLength: 150,
    },
    {
      name: 'last_name',
      label: 'Last name',
      autoComplete: 'family-name',
      maxLength: 150,
    },
    {
      name: 'username',
      label: 'Username',
      autoComplete: 'username',
      maxLength: 150,
    },
    {
      name: 'email',
      label: 'Email address',
      type: 'email',
      autoComplete: 'email',
      maxLength: 254,
    },
    {
      name: 'phone_number',
      label: 'Phone number (optional)',
      type: 'tel',
      autoComplete: 'tel',
      placeholder: '+2348012345678',
      maxLength: 16,
      optional: true,
    },
  ];

  const updateField = (name, value) => {
    setValidationError('');
    onChange(name, value);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setValidationError('');

    if (form.password.length < 8) {
      setValidationError(
        'Password must contain at least 8 characters.'
      );
      return;
    }

    if (form.password !== form.confirm_password) {
      setValidationError('Passwords do not match.');
      return;
    }

    const phone = form.phone_number.trim();

    if (phone && !/^\+[1-9][0-9]{7,14}$/.test(phone)) {
      setValidationError(
        'Enter your phone number in international format, e.g. +2348012345678.'
      );
      return;
    }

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
        textAlign: 'center',
      }}>
        Create Account
      </h3>

      {(validationError || error) && (
        <p role="alert" style={errorStyle}>
          {validationError || error}
        </p>
      )}

      {fields.map(field => (
        <div
          key={field.name}
          style={{ marginBottom: '14px' }}
        >
          <label
            htmlFor={field.name}
            style={labelStyle}
          >
            {field.label}
          </label>

          <input
            id={field.name}
            name={field.name}
            type={field.type || 'text'}
            style={inputStyle}
            value={form[field.name] || ''}
            placeholder={field.placeholder || field.label}
            autoComplete={field.autoComplete}
            autoCapitalize={
              ['username', 'email'].includes(field.name)
                ? 'none'
                : undefined
            }
            maxLength={field.maxLength}
            disabled={loading}
            required={!field.optional}
            onChange={e =>
              updateField(field.name, e.target.value)
            }
          />
        </div>
      ))}

      {[
        {
          name: 'password',
          label: 'Password',
          visible: showPw,
          toggle: setShowPw,
        },
        {
          name: 'confirm_password',
          label: 'Confirm password',
          visible: showConfirmPw,
          toggle: setShowConfirmPw,
        },
      ].map(field => (
        <div
          key={field.name}
          style={{ marginBottom: '14px' }}
        >
          <label
            htmlFor={field.name}
            style={labelStyle}
          >
            {field.label}
          </label>

          <div style={{ position: 'relative' }}>
            <input
              id={field.name}
              name={field.name}
              type={field.visible ? 'text' : 'password'}
              style={{
                ...inputStyle,
                paddingRight: '48px',
              }}
              placeholder={field.label}
              value={form[field.name]}
              autoComplete="new-password"
              minLength={8}
              disabled={loading}
              required
              onChange={e =>
                updateField(field.name, e.target.value)
              }
            />

            <button
              type="button"
              style={eyeBtn}
              disabled={loading}
              onClick={() =>
                field.toggle(prev => !prev)
              }
              aria-label={
                `${field.visible ? 'Hide' : 'Show'} ${field.label.toLowerCase()}`
              }
            >
              {field.visible
                ? <EyeOff size={20} />
                : <Eye size={20} />}
            </button>
          </div>
        </div>
      ))}

      <p style={{
        color: colors.textMuted,
        fontSize: '0.85rem',
        marginBottom: '16px',
      }}>
        Use at least 8 characters and avoid common
        or easily guessed passwords.
      </p>

      <button
        type="submit"
        disabled={loading}
        style={btnStyle}
      >
        {loading ? 'Creating account...' : 'Register'}
      </button>

      <button
        type="button"
        onClick={onLoginLink}
        disabled={loading}
        style={linkBtn}
      >
        Already have an account? Login
      </button>
    </form>
  );
}
