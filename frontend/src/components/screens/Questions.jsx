import React, { useState } from 'react';

const btnStyle = { width: '100%', padding: '16px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' };

const Questions = ({ questions, onBack }) => {
  const [selected, setSelected] = useState({});

  const handleSelect = (qi, idx) => {
    setSelected(prev => ({ ...prev, [qi]: idx }));
  };

  return (
    <div style={{ width: '100%' }}>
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
                    if (picked !== undefined) {
                      if (isCorrect) { bg = '#d5f5e3'; color = '#1e8449'; fw = 'bold'; }
                      else if (isPicked) { bg = '#fdecea'; color = '#c0392b'; }
                    }
                    return (
                      <li key={j}
                        onClick={() => picked === undefined && handleSelect(i, j)}
                        style={{
                          padding: '8px 12px', marginBottom: '6px', borderRadius: '6px',
                          background: bg, fontWeight: fw, color: color,
                          cursor: picked === undefined ? 'pointer' : 'default',
                          border: isPicked ? '2px solid #c0392b' : isCorrect && picked !== undefined ? '2px solid #1e8449' : '1px solid #ddd'
                        }}>
                        {['A','B','C','D'][j]}. {opt} {picked !== undefined && isCorrect ? '✓' : ''}{picked !== undefined && isPicked && !isCorrect ? '✗' : ''}
                      </li>
                    );
                  })}
                </ul>
              )}
              {picked !== undefined && (
                <p style={{ marginTop: '8px', fontSize: '0.85rem', fontWeight: 'bold',
                  color: picked === correctIdx ? '#1e8449' : '#c0392b' }}>
                  {picked === correctIdx ? '✅ Correct!' : `❌ Wrong. Correct answer: ${q.answer}`}
                </p>
              )}
            </div>
          );
        })}
      </div>
      <button onClick={onBack} style={btnStyle}>Back to Explanation</button>
    </div>
  );
};

export default Questions;
