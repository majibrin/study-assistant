import React from 'react';
import { Check, X, PartyPopper, BookOpen, XCircle } from 'lucide-react';

const btnStyle = { width: '100%', padding: '16px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', marginBottom: '10px' };

const Questions = ({ questions, selected, onSelect, onBack, onSubmit, submitted, score }) => {
  return (
    <div style={{ width: '100%' }}>
      {submitted && score !== null && (
        <div style={{
          background: score >= 70 ? '#d5f5e3' : score >= 40 ? '#fef9e7' : '#fdecea',
          border: `1px solid ${score >= 70 ? '#1e8449' : score >= 40 ? '#f39c12' : '#c0392b'}`,
          borderRadius: '10px', padding: '15px', marginBottom: '20px', textAlign: 'center'
        }}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
            {score >= 70 ? <PartyPopper size={22} color="#1e8449" /> : score >= 40 ? <BookOpen size={22} color="#f39c12" /> : <XCircle size={22} color="#c0392b" />}
            <h3 style={{ margin: 0, color: score >= 70 ? '#1e8449' : score >= 40 ? '#f39c12' : '#c0392b' }}>
              {score >= 70 ? 'Great job!' : score >= 40 ? 'Keep studying!' : 'Needs work!'}
            </h3>
          </div>
          <p style={{ margin: '8px 0 0', fontSize: '1.2rem', fontWeight: 'bold' }}>Score: {score}%</p>
        </div>
      )}

      <div style={{ background: '#fdfdfd', padding: '20px', borderRadius: '12px', border: '1px solid #eee', marginBottom: '20px', width: '100%', boxSizing: 'border-box' }}>
        <h3 style={{ textAlign: 'center', marginBottom: '15px' }}>Practice Questions</h3>
        {questions.map((q, i) => {
          const isObj = typeof q === 'object' && q.question;
          const picked = selected[i];
          const correctIdx = ['A','B','C','D'].indexOf(q.answer);
          return (
            <div key={i} style={{ padding: '10px', background: '#f1f2f6', borderRadius: '5px', marginBottom: '20px', textAlign: 'left' }}>
              <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>Q{i + 1}: {isObj ? q.question : q}</p>
              {isObj && q.options && (
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  {q.options.map((opt, j) => {
                    const isCorrect = j === correctIdx;
                    const isPicked = picked === j;
                    let bg = '#fff', color = '#2c3e50', fw = 'normal';
                    if (submitted) {
                      if (isCorrect) { bg = '#d5f5e3'; color = '#1e8449'; fw = 'bold'; }
                      else if (isPicked) { bg = '#fdecea'; color = '#c0392b'; }
                    } else if (isPicked) {
                      bg = '#dce6f9'; color = '#2471a3';
                    }
                    return (
                      <li key={j}
                        onClick={() => !submitted && onSelect(i, j)}
                        style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          padding: '8px 12px', marginBottom: '6px', borderRadius: '6px',
                          background: bg, fontWeight: fw, color: color,
                          cursor: submitted ? 'default' : 'pointer',
                          border: isPicked && !submitted ? '2px solid #2471a3' : isPicked && submitted ? '2px solid #c0392b' : isCorrect && submitted ? '2px solid #1e8449' : '1px solid #ddd'
                        }}>
                        <span>{['A','B','C','D'][j]}. {opt}</span>
                        {submitted && isCorrect && <Check size={16} color="#1e8449" />}
                        {submitted && isPicked && !isCorrect && <X size={16} color="#c0392b" />}
                      </li>
                    );
                  })}
                </ul>
              )}
              {submitted && (
                <p style={{ marginTop: '8px', fontSize: '0.85rem', fontWeight: 'bold',
                  color: picked === correctIdx ? '#1e8449' : '#c0392b' }}>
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
      <button onClick={onBack} style={{ ...btnStyle, background: '#2c3e50' }}>Back to Explanation</button>
    </div>
  );
};

export default Questions;
