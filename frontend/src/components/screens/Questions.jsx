import {
  Check,
  X,
  PartyPopper,
  BookOpen,
  XCircle,
} from 'lucide-react';

import { useTheme } from '../../ThemeContext';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export default function Questions({
  questions = [],
  selected = {},
  onSelect,
  onBack,
  onSubmit,
  submitted = false,
  submitting = false,
  score = null,
  quizResults = {},
}) {
  const { colors } = useTheme();

  const answeredCount = questions.filter((q, i) =>
    Number.isInteger(selected[i]) &&
    selected[i] >= 0 &&
    selected[i] < q.options.length
  ).length;

  const canSubmit =
    questions.length > 0 &&
    answeredCount === questions.length &&
    !submitted &&
    !submitting;

  const btnStyle = {
    width: '100%',
    padding: '16px',
    background: colors.primary,
    color: colors.primaryText,
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '1rem',
    marginBottom: '10px',
  };

  const bannerBg =
    score >= 70
      ? colors.successBg
      : score >= 40
        ? colors.warningBg
        : colors.dangerBg;

  const bannerColor =
    score >= 70
      ? colors.successText
      : score >= 40
        ? colors.warningText
        : colors.danger;

  const ScoreIcon =
    score >= 70
      ? PartyPopper
      : score >= 40
        ? BookOpen
        : XCircle;

  const handleSubmit = async event => {
    event.preventDefault();

    if (!canSubmit) return;

    await onSubmit();
  };

  return (
    <div style={{ width: '100%' }}>
      {submitted && score != null && (
        <div
          role="status"
          style={{
            background: bannerBg,
            border: `1px solid ${bannerColor}`,
            borderRadius: '10px',
            padding: '15px',
            marginBottom: '20px',
            textAlign: 'center',
          }}
        >
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '8px',
          }}>
            <ScoreIcon size={22} color={bannerColor} />

            <h3 style={{
              margin: 0,
              color: bannerColor,
            }}>
              {score >= 70
                ? 'Great job!'
                : score >= 40
                  ? 'Keep studying!'
                  : 'Keep practicing!'}
            </h3>
          </div>

          <p style={{
            margin: '8px 0 0',
            fontSize: '1.2rem',
            fontWeight: 'bold',
            color: colors.text,
          }}>
            Score: {score}%
          </p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        aria-busy={submitting}
      >
        <div style={{
          background: colors.surface,
          padding: '20px',
          borderRadius: '12px',
          border: `1px solid ${colors.border}`,
          marginBottom: '20px',
          width: '100%',
          boxSizing: 'border-box',
        }}>
          <h3 style={{
            textAlign: 'center',
            marginBottom: '15px',
            color: colors.text,
          }}>
            {submitted ? 'Quiz Review' : 'Practice Questions'}
          </h3>

          {!submitted && questions.length > 0 && (
            <div style={{ marginBottom: '20px' }}>
              <p style={{
                color: colors.textMuted,
                fontSize: '0.85rem',
                marginBottom: '8px',
              }}>
                {answeredCount} of {questions.length} answered
              </p>

              <div
                role="progressbar"
                aria-label="Questions answered"
                aria-valuemin={0}
                aria-valuemax={questions.length}
                aria-valuenow={answeredCount}
                style={{
                  height: '6px',
                  borderRadius: '6px',
                  background: colors.surfaceAlt,
                  overflow: 'hidden',
                }}
              >
                <div style={{
                  width: `${answeredCount / questions.length * 100}%`,
                  height: '100%',
                  background: colors.primary,
                  borderRadius: '6px',
                  transition: 'width 0.2s ease',
                }} />
              </div>
            </div>
          )}

          {questions.length === 0 && (
            <p style={{ color: colors.textMuted }}>
              No practice questions are available.
            </p>
          )}

          {questions.map((q, i) => {
            const feedback = submitted
              ? quizResults?.[i]
              : null;

            const picked = submitted
              ? feedback?.selected ?? selected[i]
              : selected[i];

            const correctIdx = feedback?.correct_idx;

            return (
              <fieldset
                key={i}
                disabled={submitted || submitting}
                style={{
                  padding: '12px',
                  background: colors.surfaceAlt,
                  borderRadius: '8px',
                  border: 'none',
                  margin: '0 0 20px',
                  minWidth: 0,
                  textAlign: 'left',
                }}
              >
                <legend style={{
                  fontWeight: 'bold',
                  color: colors.text,
                  padding: '0 4px',
                  lineHeight: '1.5',
                }}>
                  Q{i + 1}: {q.question}
                </legend>

                {(q.options || []).map((option, j) => {
                  const isPicked = picked === j;
                  const isCorrect =
                    submitted && correctIdx === j;

                  const isWrong =
                    submitted &&
                    isPicked &&
                    Number.isInteger(correctIdx) &&
                    !isCorrect;

                  let background = colors.inputBg;
                  let color = colors.text;
                  let border = `1px solid ${colors.border}`;

                  if (isCorrect) {
                    background = colors.successBg;
                    color = colors.successText;
                    border = `2px solid ${colors.successText}`;
                  } else if (isWrong) {
                    background = colors.dangerBg;
                    color = colors.danger;
                    border = `2px solid ${colors.danger}`;
                  } else if (isPicked) {
                    background = colors.surfaceAlt;
                    color = colors.secondary;
                    border = `2px solid ${colors.secondary}`;
                  }

                  return (
                    <label
                      key={j}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '12px',
                        marginBottom: '8px',
                        borderRadius: '8px',
                        background,
                        color,
                        border,
                        fontWeight: isCorrect ? 'bold' : 'normal',
                        cursor: submitted || submitting
                          ? 'default'
                          : 'pointer',
                      }}
                    >
                      <input
                        type="radio"
                        name={`question-${i}`}
                        value={j}
                        checked={isPicked}
                        onChange={() => onSelect(i, j)}
                        style={{
                          accentColor: colors.primary,
                          flexShrink: 0,
                        }}
                      />

                      <span style={{
                        flex: 1,
                        overflowWrap: 'anywhere',
                      }}>
                        {OPTION_LABELS[j]}. {option}
                      </span>

                      {isCorrect && (
                        <Check size={18} aria-label="Correct answer" />
                      )}

                      {isWrong && (
                        <X size={18} aria-label="Incorrect answer" />
                      )}
                    </label>
                  );
                })}

                {submitted && feedback && (
                  <p style={{
                    marginTop: '10px',
                    fontSize: '0.85rem',
                    fontWeight: 'bold',
                    color: feedback.is_correct
                      ? colors.successText
                      : colors.danger,
                  }}>
                    {feedback.is_correct
                      ? 'Correct!'
                      : `Incorrect. Correct answer: ${OPTION_LABELS[correctIdx]}`}
                  </p>
                )}

                {submitted && !feedback && (
                  <p style={{
                    fontSize: '0.85rem',
                    color: colors.textMuted,
                  }}>
                    Detailed answer feedback is unavailable.
                  </p>
                )}
              </fieldset>
            );
          })}
        </div>

        {!submitted && (
          <button
            type="submit"
            disabled={!canSubmit}
            style={{
              ...btnStyle,
              opacity: canSubmit ? 1 : 0.6,
              cursor: canSubmit
                ? 'pointer'
                : 'not-allowed',
            }}
          >
            {submitting
              ? 'Submitting...'
              : 'Submit Answers'}
          </button>
        )}
      </form>

      <button
        type="button"
        onClick={onBack}
        disabled={submitting}
        style={{
          ...btnStyle,
          background: colors.surfaceAlt,
          color: colors.text,
          border: `1px solid ${colors.border}`,
          opacity: submitting ? 0.6 : 1,
        }}
      >
        Back to Explanation
      </button>
    </div>
  );
}
