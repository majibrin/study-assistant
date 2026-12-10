import { useState } from 'react';
import {
  Search,
  Trash2,
  BookOpen,
  Clock,
  CheckCircle2,
} from 'lucide-react';

import { useTheme } from '../../ThemeContext';

export default function History({
  history = [],
  onOpen,
  onClear,
  onDelete,
  onHome,
  deleting = false,
}) {
  const { colors } = useTheme();
  const [search, setSearch] = useState('');

  const query = search.trim().toLowerCase();

  const filteredHistory = history.filter(study =>
    [study.topic, study.preview].some(value =>
      String(value || '').toLowerCase().includes(query)
    )
  );

  const formatDate = value => {
    if (!value) return '';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '';

    return date.toLocaleDateString('en-NG', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const btnStyle = {
    width: '100%',
    padding: '14px',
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

  const cardStyle = {
    background: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: '10px',
    padding: '16px',
    marginBottom: '12px',
    textAlign: 'left',
    overflowWrap: 'anywhere',
  };

  return (
    <div style={{ width: '100%' }}>
      <h3 style={{
        marginBottom: '6px',
        color: colors.text,
        textAlign: 'center',
      }}>
        Study Library
      </h3>

      <p style={{
        textAlign: 'center',
        color: colors.textMuted,
        fontSize: '0.9rem',
        marginBottom: '20px',
      }}>
        {history.length} saved {history.length === 1
          ? 'study'
          : 'studies'}
      </p>

      {history.length > 0 && (
        <div style={{
          position: 'relative',
          marginBottom: '18px',
        }}>
          <Search
            size={18}
            style={{
              position: 'absolute',
              left: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: colors.textMuted,
              pointerEvents: 'none',
            }}
          />

          <input
            type="search"
            aria-label="Search saved studies"
            placeholder="Search topics or notes..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%',
              padding: '14px 14px 14px 42px',
              borderRadius: '8px',
              border: `1px solid ${colors.border}`,
              background: colors.inputBg,
              color: colors.text,
              fontSize: '1rem',
              boxSizing: 'border-box',
            }}
          />
        </div>
      )}

      {history.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '30px 15px',
          color: colors.textMuted,
        }}>
          <BookOpen size={42} />

          <h4 style={{ color: colors.text }}>
            No saved studies yet
          </h4>

          <p style={{ fontSize: '0.9rem' }}>
            Your explanations and practice questions
            will appear here after studying.
          </p>
        </div>
      )}

      {history.length > 0 &&
        filteredHistory.length === 0 && (
          <p
            role="status"
            style={{
              textAlign: 'center',
              color: colors.textMuted,
              padding: '20px',
            }}
          >
            No studies match your search.
          </p>
        )}

      {filteredHistory.map(study => {
        const completed =
          study.is_quiz_completed === true;

        const date = formatDate(study.created_at);

        return (
          <article key={study.id} style={cardStyle}>
            <h4 style={{
              color: colors.text,
              margin: '0 0 8px',
              fontSize: '1rem',
            }}>
              {study.topic || 'Untitled Study'}
            </h4>

            {study.preview && (
              <p style={{
                color: colors.textMuted,
                fontSize: '0.85rem',
                lineHeight: '1.5',
                marginBottom: '12px',
              }}>
                {study.preview}
              </p>
            )}

            {date && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                color: colors.textMuted,
                fontSize: '0.8rem',
                marginBottom: '10px',
              }}>
                <Clock size={14} />
                <time dateTime={study.created_at}>
                  {date}
                </time>
              </div>
            )}

            <div style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '6px',
              fontSize: '0.8rem',
              marginBottom: '14px',
              color: completed
                ? colors.successText
                : colors.textMuted,
            }}>
              {completed
                ? <CheckCircle2 size={15} />
                : <BookOpen size={15} />}

              <span>
                {completed
                  ? 'Quiz completed'
                  : 'Quiz not completed'}
              </span>

              {completed && study.score != null && (
                <strong> — {study.score}%</strong>
              )}
            </div>

            <div style={{
              display: 'flex',
              gap: '8px',
            }}>
              <button
                type="button"
                onClick={() => onOpen(study)}
                disabled={deleting}
                style={{
                  ...btnStyle,
                  flex: 1,
                  padding: '10px',
                  fontSize: '0.9rem',
                  opacity: deleting ? 0.6 : 1,
                }}
              >
                {completed ? 'Review Study' : 'Open Study'}
              </button>

              <button
                type="button"
                onClick={() => onDelete(study.id)}
                disabled={deleting}
                aria-label={`Delete ${study.topic || 'study'}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '10px 14px',
                  background: 'transparent',
                  color: colors.danger,
                  border: `1px solid ${colors.danger}`,
                  borderRadius: '8px',
                  cursor: deleting
                    ? 'not-allowed'
                    : 'pointer',
                  opacity: deleting ? 0.6 : 1,
                }}
              >
                <Trash2 size={18} />
              </button>
            </div>
          </article>
        );
      })}

      {history.length > 0 && (
        <button
          type="button"
          onClick={onClear}
          disabled={deleting}
          style={{
            ...btnStyle,
            background: 'transparent',
            color: colors.danger,
            border: `1px solid ${colors.danger}`,
            marginTop: '16px',
            opacity: deleting ? 0.6 : 1,
            cursor: deleting
              ? 'not-allowed'
              : 'pointer',
          }}
        >
          {deleting ? 'Deleting...' : 'Clear History'}
        </button>
      )}

      <button
        type="button"
        onClick={onHome}
        disabled={deleting}
        style={linkBtn}
      >
        Back home
      </button>
    </div>
  );
}
