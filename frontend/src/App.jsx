import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';

const API = 'http://127.0.0.1:8000/api';
const LOGO_URL = "https://res.cloudinary.com/dys8am55x/image/upload/v1768131222/logo_rk0anr.png";
const LOADER_URL = "https://res.cloudinary.com/dys8am55x/image/upload/v1768131222/loader_riacbw.png";


const Wrap = ({ children, centered = false }) => (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: centered ? 'center' : 'flex-start',
      width: '100%', minHeight: '100vh', padding: '20px', boxSizing: 'border-box'
    }}>
      <div style={{ width: '100%', maxWidth: '500px', textAlign: 'center' }}>
        {children}
      </div>
    </div>
  );


function QuestionsScreen({ questions, onBack }) {
  const [selected, setSelected] = React.useState({});

  const handleSelect = (qi, opt) => {
    setSelected(prev => ({ ...prev, [qi]: opt }));
  };

  return (
    <div style={{ width: '100%' }}>
      <div style={{ background: '#fdfdfd', padding: '20px', borderRadius: '12px', border: '1px solid #eee', marginBottom: '20px', width: '100%', boxSizing: 'border-box' }}>
        <h3 style={{ textAlign: 'center', marginBottom: '15px' }}>Practice Questions</h3>
        {questions.map((q, i) => {
          const isObj = typeof q === 'object' && q.question;
          const picked = selected[i];
          return (
            <div key={i} style={{ padding: '10px', background: '#f1f2f6', borderRadius: '5px', marginBottom: '20px', textAlign: 'left' }}>
              <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>Q{i + 1}: {isObj ? q.question : q}</p>
              {isObj && q.options && (
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  {q.options.map((opt, j) => {
                    const isCorrect = opt.startsWith(q.answer + '.');
                    const isPicked = picked === opt;
                    let bg = '#fff';
                    let color = '#2c3e50';
                    let fw = 'normal';
                    if (picked) {
                      if (isCorrect) { bg = '#d5f5e3'; color = '#1e8449'; fw = 'bold'; }
                      else if (isPicked) { bg = '#fdecea'; color = '#c0392b'; }
                    }
                    return (
                      <li key={j}
                        onClick={() => !picked && handleSelect(i, opt)}
                        style={{
                          padding: '8px 12px', marginBottom: '6px', borderRadius: '6px',
                          background: bg, fontWeight: fw, color: color,
                          cursor: picked ? 'default' : 'pointer',
                          border: isPicked ? '2px solid #c0392b' : isCorrect && picked ? '2px solid #1e8449' : '1px solid #ddd'
                        }}>
                        {opt} {picked && isCorrect ? '✓' : ''}{picked && isPicked && !isCorrect ? '✗' : ''}
                      </li>
                    );
                  })}
                </ul>
              )}
              {picked && (
                <p style={{ marginTop: '8px', fontSize: '0.85rem', color: picked.startsWith(q.answer + '.') ? '#1e8449' : '#c0392b', fontWeight: 'bold' }}>
                  {picked.startsWith(q.answer + '.') ? '✅ Correct!' : `❌ Wrong. Correct answer: ${q.answer}`}
                </p>
              )}
            </div>
          );
        })}
      </div>
      <button onClick={onBack} style={{ width: '100%', padding: '16px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' }}>Back to Explanation</button>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState('landing');
  const [note, setNote] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [token, setToken] = useState(localStorage.getItem('access') || null);
  const [username, setUsername] = useState(localStorage.getItem('username') || null);
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');

  const authAxios = useMemo(() => axios.create({
    baseURL: API,
    headers: { Authorization: `Bearer ${token}` }
  }), [token]);

  useEffect(() => {
    if (token) setScreen('home');
    else setScreen('landing');
  }, [token]);

  const handleRegister = async () => {
    setAuthError('');
    try {
      const res = await axios.post(`${API}/register/`, form);
      localStorage.setItem('access', res.data.access);
      localStorage.setItem('refresh', res.data.refresh);
      localStorage.setItem('username', res.data.username);
      setToken(res.data.access);
      setUsername(res.data.username);
    } catch (e) {
      setAuthError(e.response?.data?.error || 'Registration failed.');
    }
  };

  const handleLogin = async () => {
    setAuthError('');
    try {
      const res = await axios.post(`${API}/login/`, {
        username: form.username,
        password: form.password
      });
      localStorage.setItem('access', res.data.access);
      localStorage.setItem('refresh', res.data.refresh);
      localStorage.setItem('username', res.data.username);
      setToken(res.data.access);
      setUsername(res.data.username);
    } catch (e) {
      setAuthError(e.response?.data?.error || 'Login failed.');
    }
  };

  const handleLogout = async () => {
    try {
      await authAxios.post('/logout/', { refresh: localStorage.getItem('refresh') });
    } catch (e) {}
    localStorage.clear();
    setToken(null);
    setUsername(null);
    setNote('');
    setResult(null);
    setHistory([]);
    setScreen('landing');
  };

  const handleExplain = async () => {
    if (!note) return alert('Paste your notes first!');
    setLoading(true);
    try {
      const res = await authAxios.post('/explain/', { note });
      setResult(res.data);
      setNote('');
      setScreen('explanation');
    } catch (e) { alert('AI error, try again!'); }
    setLoading(false);
  };

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await authAxios.get('/saved/');
      setHistory(res.data);
      setScreen('history');
    } catch (e) { alert('Could not load library'); }
    setLoading(false);
  };

  const clearHistory = async () => {
    if (!window.confirm('Clear all saved studies?')) return;
    await authAxios.delete('/clear/');
    setHistory([]);
  };

  const formatText = (text) => {
    return text.split('\n').map((line, i) => {
      if (!line.trim()) return null;
      const parts = line.split(/\*\*(.*?)\*\*/g);
      const rendered = parts.map((part, j) =>
        j % 2 === 1 ? <strong key={j}>{part}</strong> : part
      );
      if (line.startsWith('*')) return <li key={i} style={{ marginBottom: '5px' }}>{rendered}</li>;
      return <p key={i} style={{ lineHeight: '1.6' }}>{rendered}</p>;
    });
  };


  if (loading) return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
      display: 'flex', flexDirection: 'column',
      justifyContent: 'center', alignItems: 'center',
      background: '#fff', zIndex: 999
    }}>
      <img src={LOADER_URL} style={{ width: '80px', animation: 'spin 2s linear infinite' }} alt="Loading" />
      <p style={{ color: '#27ae60', fontWeight: 'bold', marginTop: '20px' }}>Thinking...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <Wrap centered={['landing', 'login', 'register'].includes(screen)}>
      <style>{`body, html, #root { margin: 0; padding: 0; width: 100%; } p, li { text-align: left; }`}</style>

      {!['landing', 'login', 'register'].includes(screen) && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: '20px' }}>
          <img src={LOGO_URL} style={{ width: '90px' }} alt="Thinkora" />
          <div style={{ textAlign: 'right' }}>
            <small style={{ color: '#7f8c8d' }}>Hi, {username}</small><br />
            <button onClick={handleLogout} style={linkBtn}>Logout</button>
          </div>
        </div>
      )}

      {screen === 'landing' && (
        <>
          <img src={LOGO_URL} style={{ width: '220px', marginBottom: '30px' }} alt="Logo" />
          <h2 style={{ fontSize: '1.6rem', fontWeight: 'bold' }}>Study smarter for your courses</h2>
          <p style={{ color: '#7f8c8d', marginBottom: '30px', textAlign: 'center' }}>AI-powered clarity for Nigerian university students.</p>
          <button onClick={() => setScreen('login')} style={btnStyle}>Login</button>
          <button onClick={() => setScreen('register')} style={{ ...btnStyle, background: '#2c3e50', marginTop: '12px' }}>Create Account</button>
        </>
      )}

      {screen === 'register' && (
        <>
          <h3 style={{ marginBottom: '20px' }}>Create Account</h3>
          {authError && <p style={errorStyle}>{authError}</p>}
          <input style={inputStyle} placeholder="Username" value={form.username}
            onChange={e => setForm(f => ({ ...f, username: e.target.value }))} />
          <input style={inputStyle} placeholder="Email" value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          <input style={inputStyle} type="password" placeholder="Password" value={form.password}
            onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
          <button onClick={handleRegister} style={btnStyle}>Register</button>
          <button onClick={() => setScreen('login')} style={linkBtn}>Already have an account? Login</button>
        </>
      )}

      {screen === 'login' && (
        <>
          <h3 style={{ marginBottom: '20px' }}>Welcome Back</h3>
          {authError && <p style={errorStyle}>{authError}</p>}
          <input style={inputStyle} placeholder="Username" value={form.username}
            onChange={e => setForm(f => ({ ...f, username: e.target.value }))} />
          <input style={inputStyle} type="password" placeholder="Password" value={form.password}
            onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
          <button onClick={handleLogin} style={btnStyle}>Login</button>
          <button onClick={() => setScreen('register')} style={linkBtn}>No account? Register</button>
        </>
      )}

      {screen === 'home' && (
        <>
          <h3 style={{ marginBottom: '20px' }}>What are you studying today?</h3>
          <button onClick={() => setScreen('input')} style={btnStyle}>Start Studying</button>
          <button onClick={fetchHistory} style={{ ...btnStyle, background: '#95a5a6', marginTop: '12px' }}>View Library</button>
        </>
      )}

      {screen === 'input' && (
        <>
          <h3 style={{ marginBottom: '15px' }}>Paste your note or topic</h3>
          <textarea style={textareaStyle} value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="E.g. Law of Contract..." />
          <button onClick={handleExplain} disabled={loading} style={{ ...btnStyle, background: loading ? '#95a5a6' : '#27ae60', cursor: loading ? 'not-allowed' : 'pointer' }}>{loading ? 'Analyzing...' : 'Explain This'}</button>
          <button onClick={() => setScreen('home')} style={linkBtn}>Back</button>
        </>
      )}

      {screen === 'explanation' && result && (
        <>
          <div style={cardStyle}>
            <h3 style={{ textAlign: 'center', marginBottom: '15px' }}>Simplified Explanation</h3>
            {formatText(result.explanation)}
          </div>
          <button onClick={() => setScreen('questions')} style={btnStyle}>Practice Questions</button>
          <button onClick={() => setScreen('home')} style={linkBtn}>Back home</button>
        </>
      )}

      {screen === 'questions' && result && (
        <QuestionsScreen
          questions={result.questions}
          onBack={() => setScreen('explanation')}
        />
      )}

      {screen === 'history' && (
        <>
          <h3 style={{ marginBottom: '20px' }}>Study Library</h3>
          {history.length === 0
            ? <p style={{ textAlign: 'center' }}>No saved studies yet.</p>
            : history.map(s => (
              <div key={s.id} style={historyItem}>
                <span style={{ flex: 1, textAlign: 'left' }}>{s.note.substring(0, 40)}...</span>
                <button onClick={() => { setResult(s); setScreen('explanation'); }} style={smallBtn}>Open</button>
              </div>
            ))}
          {history.length > 0 && <button onClick={clearHistory} style={{ ...btnStyle, background: '#e74c3c', marginTop: '20px' }}>Clear History</button>}
          <button onClick={() => setScreen('home')} style={linkBtn}>Back home</button>
        </>
      )}
    </Wrap>
  );
}

const btnStyle = { width: '100%', padding: '16px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'block' };
const inputStyle = { width: '100%', padding: '14px', borderRadius: '8px', border: '1px solid #ddd', marginBottom: '12px', fontSize: '1rem', boxSizing: 'border-box' };
const textareaStyle = { width: '100%', height: '250px', padding: '15px', borderRadius: '8px', border: '1px solid #ddd', marginBottom: '15px', fontSize: '1rem', boxSizing: 'border-box' };
const cardStyle = { background: '#fdfdfd', padding: '20px', borderRadius: '12px', border: '1px solid #eee', marginBottom: '20px', width: '100%', boxSizing: 'border-box' };
const linkBtn = { background: 'none', border: 'none', color: '#3498db', cursor: 'pointer', marginTop: '15px', width: '100%', textAlign: 'center', fontSize: '0.95rem' };
const historyItem = { borderBottom: '1px solid #eee', padding: '15px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' };
const smallBtn = { padding: '8px 15px', background: '#3498db', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' };
const questionBox = { padding: '10px', background: '#f1f2f6', borderRadius: '5px', marginBottom: '10px', textAlign: 'left' };
const errorStyle = { color: '#e74c3c', background: '#fdecea', padding: '10px', borderRadius: '6px', marginBottom: '12px', textAlign: 'center' };
