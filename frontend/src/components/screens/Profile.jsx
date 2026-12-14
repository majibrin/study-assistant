import {
  Monitor,
  Sun,
  Moon,
  ChevronDown,
  LogOut,
  ShieldCheck,
  Settings as SettingsIcon,
} from 'lucide-react';

import { useTheme } from '../../ThemeContext';
import Avatar from '../Avatar';
import { APP_VERSION } from '../../constants';

const ACADEMIC_FIELDS = [
  {
    name: 'university',
    label: 'University',
    placeholder: 'e.g. GSU, UNILAG',
  },
  {
    name: 'department',
    label: 'Department',
    placeholder: 'e.g. Computer Science',
  },
  {
    name: 'city',
    label: 'City',
    placeholder: 'e.g. Gombe, Lagos',
  },
];

const STUDY_PREFERENCES = [
  {
    name: 'language',
    label: 'Explanation style',
    options: [
      ['english', 'English (neutral)'],
      ['pidgin', 'English + Pidgin flavour'],
      ['hausa', 'English + Hausa references'],
      ['yoruba', 'English + Yoruba references'],
      ['igbo', 'English + Igbo references'],
    ],
  },
  {
    name: 'level',
    label: 'Academic level',
    options: [
      ['', 'Select Level'],
      ...[100, 200, 300, 400, 500, 600].map(
        level => [String(level), `${level} Level`]
      ),
    ],
  },
  {
    name: 'study_goal',
    label: 'Study goal',
    options: [
      ['', 'Select Study Goal'],
      ['pass', 'Pass Exams'],
      ['deep', 'Deep Understanding'],
      ['both', 'Both'],
    ],
  },
  {
    name: 'exam_focus',
    label: 'Exam focus',
    options: [
      ['', 'Select Exam Focus'],
      ['waec', 'WAEC'],
      ['jamb', 'JAMB'],
      ['university', 'University Exams'],
      ['professional', 'Professional Certs'],
    ],
  },
];

const THEME_OPTIONS = [
  { value: 'system', label: 'System', Icon: Monitor },
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
];

export default function Profile({
  profile,
  onChange,
  onSave,
  onSkip,
  onLogout,
  message,
  saving = false,
  isNewUser,
  isStaff,
  onAdmin,
  onSettings,
  onAvatarUpload,
}) {
  const { colors, preference, setPreference } = useTheme();

  const fullName = [
    profile.first_name,
    profile.last_name,
  ].filter(Boolean).join(' ') || profile.username;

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

  const selectStyle = {
    ...inputStyle,
    appearance: 'none',
    paddingRight: '40px',
    background: colors.surfaceAlt,
    cursor: 'pointer',
  };

  const labelStyle = {
    display: 'block',
    textAlign: 'left',
    fontSize: '0.85rem',
    color: colors.textMuted,
    marginBottom: '6px',
  };

  const sectionTitle = {
    textAlign: 'left',
    fontSize: '1rem',
    fontWeight: 'bold',
    color: colors.text,
    marginTop: '24px',
    marginBottom: '12px',
  };

  const actionStyle = {
    width: '100%',
    padding: '12px',
    background: 'transparent',
    border: `1.5px solid ${colors.border}`,
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '0.95rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    marginBottom: '10px',
    color: colors.text,
  };

  const saveStyle = {
    width: '100%',
    padding: '16px',
    background: colors.primary,
    color: colors.primaryText,
    border: 'none',
    borderRadius: '8px',
    fontWeight: 'bold',
    fontSize: '1rem',
    marginTop: '16px',
    opacity: saving ? 0.6 : 1,
    cursor: saving ? 'not-allowed' : 'pointer',
  };

  const themeOptionStyle = active => ({
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px',
    padding: '12px 8px',
    borderRadius: '10px',
    cursor: 'pointer',
    border: active
      ? `2px solid ${colors.primary}`
      : `1.5px solid ${colors.border}`,
    background: active
      ? colors.successBg
      : colors.surfaceAlt,
    color: active
      ? colors.successText
      : colors.text,
    fontSize: '0.8rem',
    fontWeight: active ? 'bold' : 'normal',
  });

  const handleSubmit = async event => {
    event.preventDefault();

    if (!saving) {
      await onSave();
    }
  };

  const successMessage = [
    'Profile saved successfully.',
    'Avatar updated successfully.',
  ].includes(message);

  return (
    <div style={{ width: '100%' }}>
      <h3 style={{
        color: colors.text,
        marginBottom: '5px',
        textAlign: 'center',
      }}>
        {isNewUser
          ? 'Welcome to Thinkora!'
          : 'Your Profile'}
      </h3>

      <p style={{
        color: colors.textMuted,
        fontSize: '0.9rem',
        marginBottom: '16px',
        textAlign: 'center',
      }}>
        Personalize your study experience.
      </p>

      {!isNewUser && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginBottom: '20px',
        }}>
          <Avatar
            avatarUrl={profile.avatar_url}
            username={profile.username}
            size={88}
            editable={!saving}
            onUploaded={onAvatarUpload}
          />

          <strong style={{
            color: colors.text,
            marginTop: '10px',
          }}>
            {fullName}
          </strong>

          <span style={{
            color: colors.textMuted,
            fontSize: '0.85rem',
          }}>
            @{profile.username}
          </span>

          <span style={{
            color: colors.textMuted,
            fontSize: '0.85rem',
            marginTop: '6px',
            overflowWrap: 'anywhere',
          }}>
            {profile.email}
          </span>

          <span style={{
            fontSize: '0.75rem',
            color: profile.is_email_verified
              ? colors.successText
              : colors.textMuted,
            marginTop: '4px',
          }}>
            {profile.is_email_verified
              ? 'Email verified'
              : 'Email not verified'}
          </span>

          {profile.phone_number && (
            <>
              <span style={{
                color: colors.textMuted,
                fontSize: '0.85rem',
                marginTop: '8px',
              }}>
                {profile.phone_number}
              </span>

              <span style={{
                fontSize: '0.75rem',
                color: profile.is_phone_verified
                  ? colors.successText
                  : colors.textMuted,
              }}>
                {profile.is_phone_verified
                  ? 'Phone verified'
                  : 'Phone not verified'}
              </span>
            </>
          )}
        </div>
      )}

      {message && (
        <p
          role={successMessage ? 'status' : 'alert'}
          style={{
            padding: '10px',
            borderRadius: '6px',
            marginBottom: '12px',
            textAlign: 'center',
            background: successMessage
              ? colors.successBg
              : colors.dangerBg,
            color: successMessage
              ? colors.successText
              : colors.danger,
          }}
        >
          {message}
        </p>
      )}

      <h4 style={sectionTitle}>Appearance</h4>

      <div style={{
        display: 'flex',
        gap: '8px',
      }}>
        {THEME_OPTIONS.map(({ value, label, Icon }) => (
          <button
            key={value}
            type="button"
            style={themeOptionStyle(preference === value)}
            aria-pressed={preference === value}
            onClick={() => setPreference(value)}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} aria-busy={saving}>
        <h4 style={sectionTitle}>
          Academic Information
        </h4>

        {ACADEMIC_FIELDS.map(field => (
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
              style={inputStyle}
              placeholder={field.placeholder}
              value={profile[field.name] || ''}
              disabled={saving}
              onChange={e =>
                onChange(field.name, e.target.value)
              }
            />
          </div>
        ))}

        <h4 style={sectionTitle}>
          Study Preferences
        </h4>

        {STUDY_PREFERENCES.map(field => (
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

            {field.name === 'language' && (
              <p style={{
                fontSize: '0.8rem',
                color: colors.textMuted,
                marginBottom: '8px',
              }}>
                Explanations remain in English, with
                cultural references from your chosen
                language.
              </p>
            )}

            <div style={{ position: 'relative' }}>
              <select
                id={field.name}
                name={field.name}
                style={selectStyle}
                value={profile[field.name] || ''}
                disabled={saving}
                onChange={e =>
                  onChange(field.name, e.target.value)
                }
              >
                {field.options.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={18}
                style={{
                  position: 'absolute',
                  right: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                  color: colors.textMuted,
                }}
              />
            </div>
          </div>
        ))}

        <button
          type="submit"
          disabled={saving}
          style={saveStyle}
        >
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>

      {isNewUser ? (
        <button
          type="button"
          onClick={onSkip}
          disabled={saving}
          style={{
            ...actionStyle,
            border: 'none',
            color: colors.secondary,
            marginTop: '10px',
          }}
        >
          Skip for now
        </button>
      ) : (
        <>
          <h4 style={sectionTitle}>Account</h4>

          <button
            type="button"
            onClick={onSettings}
            disabled={saving}
            style={actionStyle}
          >
            <SettingsIcon size={18} />
            Settings
          </button>

          {isStaff && (
            <button
              type="button"
              onClick={onAdmin}
              disabled={saving}
              style={{
                ...actionStyle,
                color: colors.secondary,
                borderColor: colors.secondary,
              }}
            >
              <ShieldCheck size={18} />
              Admin Analytics
            </button>
          )}

          <button
            type="button"
            onClick={onLogout}
            disabled={saving}
            style={{
              ...actionStyle,
              color: colors.danger,
              borderColor: colors.danger,
            }}
          >
            <LogOut size={18} />
            Logout
          </button>
        </>
      )}

      <footer style={{
        textAlign: 'center',
        color: colors.textMuted,
        fontSize: '0.75rem',
        marginTop: '28px',
        paddingBottom: '12px',
      }}>
        <div>Thinkora AI Study Assistant</div>
        <div style={{ marginTop: '4px' }}>
          Version {APP_VERSION}
        </div>
      </footer>
    </div>
  );
}
