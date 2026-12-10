import { useTheme } from '../../ThemeContext';

const MAX_NOTE_LENGTH = 10000;

export default function Input({
  note,
  onChange,
  onSubmit,
  onBack,
  loading = false,
}) {
  const { colors } = useTheme();

  const characterCount = note.length;

  const canSubmit =
    !loading &&
    note.trim().length > 0 &&
    characterCount <= MAX_NOTE_LENGTH;

  const textareaStyle = {
    width: '100%',
    minHeight: '250px',
    padding: '15px',
    borderRadius: '8px',
    border: `1px solid ${colors.border}`,
    fontSize: '1rem',
    lineHeight: '1.6',
    boxSizing: 'border-box',
    background: colors.inputBg,
    color: colors.text,
    resize: 'vertical',
    fontFamily: 'inherit',
  };

  const btnStyle = {
    width: '100%',
    padding: '16px',
    border: 'none',
    borderRadius: '8px',
    cursor: canSubmit ? 'pointer' : 'not-allowed',
    fontWeight: 'bold',
    fontSize: '1rem',
    background: canSubmit
      ? colors.primary
      : colors.surfaceAlt,
    color: canSubmit
      ? colors.primaryText
      : colors.textMuted,
  };

  const linkBtn = {
    background: 'none',
    border: 'none',
    color: colors.secondary,
    cursor: loading ? 'not-allowed' : 'pointer',
    marginTop: '12px',
    width: '100%',
    textAlign: 'center',
    fontSize: '0.95rem',
    opacity: loading ? 0.6 : 1,
  };

  const handleSubmit = async event => {
    event.preventDefault();

    if (!canSubmit) return;

    await onSubmit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{ width: '100%' }}
      aria-busy={loading}
    >
      <h3 style={{
        marginBottom: '8px',
        color: colors.text,
        textAlign: 'center',
      }}>
        Start Studying
      </h3>

      <p style={{
        color: colors.textMuted,
        fontSize: '0.9rem',
        textAlign: 'center',
        marginBottom: '20px',
      }}>
        Enter a topic or paste your study notes.
        Thinkora will explain the material and
        generate practice questions.
      </p>

      <label
        htmlFor="study-note"
        style={{
          display: 'block',
          color: colors.text,
          fontSize: '0.9rem',
          fontWeight: '500',
          marginBottom: '8px',
          textAlign: 'left',
        }}
      >
        Your note or topic
      </label>

      <textarea
        id="study-note"
        name="note"
        style={textareaStyle}
        value={note}
        onChange={e => onChange(e.target.value)}
        placeholder="E.g. Law of Contract..."
        maxLength={MAX_NOTE_LENGTH}
        aria-describedby="note-counter"
        disabled={loading}
        required
      />

      <p
        id="note-counter"
        style={{
          textAlign: 'right',
          fontSize: '0.8rem',
          color: characterCount >= MAX_NOTE_LENGTH
            ? colors.danger
            : colors.textMuted,
          marginTop: '6px',
          marginBottom: '16px',
        }}
      >
        {characterCount.toLocaleString()} /{' '}
        {MAX_NOTE_LENGTH.toLocaleString()} characters
      </p>

      {loading && (
        <p
          role="status"
          style={{
            color: colors.textMuted,
            fontSize: '0.85rem',
            textAlign: 'center',
            marginBottom: '14px',
          }}
        >
          Thinkora is preparing your explanation
          and practice questions. Please wait.
        </p>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        style={btnStyle}
      >
        {loading ? 'Analyzing...' : 'Explain This'}
      </button>

      <button
        type="button"
        onClick={onBack}
        disabled={loading}
        style={linkBtn}
      >
        Back
      </button>
    </form>
  );
}
