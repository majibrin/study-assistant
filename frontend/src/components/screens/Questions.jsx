import React from 'react';
import { Check, X, PartyPopper, BookOpen, XCircle } from 'lucide-react';
import { useTheme } from '../../ThemeContext';

const Questions = ({ questions, selected, onSelect, onBack, onSubmit, submitted, score }) => {
  const { colors } = useTheme();
  const btnStyle = { width: '100%', padding: '16px', background: colors.primary, color: colors.primaryText, border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', marginBottom: '10px' };

  const bannerBg = score >= 70 ? colors.successBg : score >= 40 ? colors.warningBg : colors.dangerBg;
  const bannerColor = score >= 70 ? colors.successText : score >= 40 ? colors.warningText : colors.danger;

  return (
    <div style={{ width: '100%' }}>
      {submitted && score !== null && (
        <div style={{
          background: bannerBg, border: `1px solid ${bannerColor}`,
          borderRadius: '10px', padding: '15px', marginBottom: '20px', textAlign: 'center'
        }}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
            {score >= 70 ? <PartyPopper size={22} color={bannerColor} /> : score >= 40 ? <BookOpen size={22} color={bannerColor} /> : <XCircle size={22} color={bannerColor} />}
            <h3 style={{ margin: 0, color: bannerColor }}>
              {score >= 70 ? 'Great job!' : score >= 40 ? 'Keep studying!' : 'Needs work!'}
            </h3>
          </div>
          <p style={{ margin: '8px 0 0', fontSize: '1.2rem', fontWeight: 'bold', color: colors.text }}>Score: {score}%</p>
        </div>
      )}

      <div style={{ background: colors.surface, padding: '20px', borderRadius: '12px', border: `1px solid ${colors.border}`, marginBottom: '20px', width: '100%', boxSizing: 'border-box' }}>
        <h3 style={{ textAlign: 'center', marginBottom: '15px', color: colors.text }}>Practice Questions</h3>
        {questions.map((q, i) => {
          const isObj = typeof q === 'object' && q.question;
          const picked = selected[i];
          const correctIdx = ['A','B','C','D'].indexOf(q.answer);
          return (
            <div key={i} style={{ padding: '10px', background: colors.surfaceAlt, borderRadius: '5px', marginBottom: '20px', textAlign: 'left' }}>
              <p style={{ fontWeight: 'bold', marginBottom: '10px', color: colors.text }}>Q{i + 1}: {isObj ? q.question : q}</p>
              {isObj && q.options && (
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  {q.options.map((opt, j) => {
                    const isCorrect = j === correctIdx;
                    const isPicked = picked === j;
                    let bg = colors.inputBg, color = colors.text, fw = 'normal';
                    if (submitted) {
                      if (isCorrect) { bg = colors.successBg; color = colors.successText; fw = 'bold'; }
                      else if (isPicked) { bg = colors.dangerBg; color = colors.danger; }
                    } else if (isPicked) {
                      bg = colors.surfaceAlt; color = colors.secondary;
                    }
                    return (
                      <li key={j}
                        onClick={() => !submitted && onSelect(i, j)}
                        style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          padding: '8px 12px', marginBottom: '6px', borderRadius: '6px',
                          background: bg, fontWeight: fw, color: color,
                          cursor: submitted ? 'default' : 'pointer',
                          border: isPicked && !submitted ? `2px solid ${colors.secondary}` : isPicked && submitted ? `2px solid ${colors.danger}` : isCorrect && submitted ? `2px solid ${colors.successText}` : `1px solid ${colors.border}`
                        }}>
                        <span>{['A','B','C','D'][j]}. {opt}</span>
                        {submitted && isCorrect && <Check size={16} color={colors.successText} />}
                        {submitted && isPicked && !isCorrect && <X size={16} color={colors.danger} />}
                      </li>
                    );
                  })}
                </ul>
              )}
              {submitted && (
                <p style={{ marginTop: '8px', fontSize: '0.85rem', fontWeight: 'bold',
                  color: picked === correctIdx ? colors.successText : colors.danger }}>
                  {picked === correctIdx ? 'Correct!' : `Wrong. Correct answer: ${q.answer}`}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {!submitted && (
        <button onClick={onSubmit} style={btnStyle}>Submit Answers</button>
      )}
      <button onClick={onBack} style={{ ...btnStyle, background: colors.surfaceAlt, color: colors.text, border: `1px solid ${colors.border}` }}>Back to Explanation</button>
    </div>
  );
};

export default Questions;
