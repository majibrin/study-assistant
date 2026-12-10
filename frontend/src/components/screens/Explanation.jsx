import ReactMarkdown from 'react-markdown';
import { useTheme } from '../../ThemeContext';

export default function Explanation({
  result,
  onQuestions,
  onHome,
}) {
  const { colors } = useTheme();

  const completed = result?.is_quiz_completed === true;
  const hasQuestions = result?.questions?.length > 0;

  const cardStyle = {
    background: colors.surface,
    padding: '20px',
    borderRadius: '12px',
    border: `1px solid ${colors.border}`,
    marginBottom: '20px',
    width: '100%',
    boxSizing: 'border-box',
    color: colors.text,
    textAlign: 'left',
    lineHeight: '1.7',
    overflowWrap: 'anywhere',
  };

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

  const markdownComponents = {
    h1: ({ children }) => (
      <h3 style={{ margin: '20px 0 10px' }}>
        {children}
      </h3>
    ),

    h2: ({ children }) => (
      <h4 style={{ margin: '18px 0 10px' }}>
        {children}
      </h4>
    ),

    h3: ({ children }) => (
      <h5 style={{ margin: '16px 0 8px' }}>
        {children}
      </h5>
    ),

    p: ({ children }) => (
      <p style={{ margin: '0 0 14px' }}>
        {children}
      </p>
    ),

    ul: ({ children }) => (
      <ul style={{
        paddingLeft: '24px',
        marginBottom: '14px',
      }}>
        {children}
      </ul>
    ),

    ol: ({ children }) => (
      <ol style={{
        paddingLeft: '24px',
        marginBottom: '14px',
      }}>
        {children}
      </ol>
    ),

    li: ({ children }) => (
      <li style={{ marginBottom: '6px' }}>
        {children}
      </li>
    ),

    blockquote: ({ children }) => (
      <blockquote style={{
        borderLeft: `3px solid ${colors.primary}`,
        background: colors.surfaceAlt,
        padding: '12px',
        margin: '14px 0',
        borderRadius: '4px',
      }}>
        {children}
      </blockquote>
    ),

    pre: ({ children }) => (
      <pre style={{
        background: colors.surfaceAlt,
        border: `1px solid ${colors.border}`,
        borderRadius: '8px',
        padding: '14px',
        overflowX: 'auto',
        fontSize: '0.85rem',
        marginBottom: '14px',
      }}>
        {children}
      </pre>
    ),

    code: ({ children, className }) => (
      <code
        className={className}
        style={{
          background: colors.surfaceAlt,
          borderRadius: '4px',
          fontSize: '0.9em',
          fontFamily: 'monospace',
        }}
      >
        {children}
      </code>
    ),

    a: ({ children, href }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: colors.secondary }}
      >
        {children}
      </a>
    ),
  };

  if (!result?.explanation) {
    return (
      <div style={{ width: '100%' }}>
        <p role="status" style={{ color: colors.textMuted }}>
          No explanation is available.
        </p>

        <button
          type="button"
          onClick={onHome}
          style={linkBtn}
        >
          Back home
        </button>
      </div>
    );
  }

  return (
    <div style={{ width: '100%' }}>
      <div style={cardStyle}>
        <h3 style={{
          textAlign: 'center',
          marginBottom: '8px',
          color: colors.text,
        }}>
          Simplified Explanation
        </h3>

        {result.topic && (
          <p style={{
            textAlign: 'center',
            fontWeight: 'bold',
            color: colors.secondary,
            marginBottom: '20px',
          }}>
            {result.topic}
          </p>
        )}

        <ReactMarkdown
          components={markdownComponents}
          skipHtml
          disallowedElements={['img']}
        >
          {result.explanation}
        </ReactMarkdown>
      </div>

      {completed && result.score != null && (
        <div style={{
          background: colors.successBg,
          color: colors.successText,
          padding: '14px',
          borderRadius: '8px',
          textAlign: 'center',
          marginBottom: '16px',
        }}>
          Quiz completed — Score: {result.score}%
        </div>
      )}

      {hasQuestions && (
        <button
          type="button"
          onClick={onQuestions}
          style={btnStyle}
        >
          {completed ? 'Review Quiz' : 'Practice Questions'}
        </button>
      )}

      <button
        type="button"
        onClick={onHome}
        style={linkBtn}
      >
        Back home
      </button>
    </div>
  );
}
