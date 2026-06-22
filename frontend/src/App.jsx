import React, { useState, useEffect, useMemo } from 'react';
import { makeAuthAxios, authAPI, profileAPI, studyAPI, adminAPI } from './api';
import Layout from './components/Layout';
import Loader from './components/Loader';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import Landing from './components/screens/Landing';
import Login from './components/screens/Login';
import Register from './components/screens/Register';
import Home from './components/screens/Home';
import Profile from './components/screens/Profile';
import Settings from './components/screens/Settings';
import Input from './components/screens/Input';
import Explanation from './components/screens/Explanation';
import Questions from './components/screens/Questions';
import History from './components/screens/History';
import Dashboard from './components/screens/Dashboard';
import AdminDashboard from './components/screens/AdminDashboard';

const AUTH_SCREENS = ['landing', 'login', 'register'];

const EMPTY_PROFILE = {
  username: '', email: '', avatar_url: '',
  university: '', department: '', city: '',
  language: 'english', level: '', study_goal: '', exam_focus: '',
  streak: 0, total_notes: 0, topic_stats: {}
};

const EMPTY_FORM = { username: '', email: '', password: '' };

export default function App() {
  const initialToken = localStorage.getItem('access') || null;
  const [screen, setScreen] = useState(initialToken ? 'home' : 'landing');
  const [isNewUser, setIsNewUser] = useState(false);
  const [isStaff, setIsStaff] = useState(false);
  const [adminData, setAdminData] = useState(null);
  const [note, setNote] = useState('');
  const [result, setResult] = useState(null);
  const [selected, setSelected] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [token, setToken] = useState(initialToken);
  const [username, setUsername] = useState(localStorage.getItem('username') || null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [authError, setAuthError] = useState('');
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [profileMsg, setProfileMsg] = useState('');

  const authAxios = useMemo(() => makeAuthAxios(token), [token]);

  useEffect(() => {
    if (initialToken) {
      fetchProfile(makeAuthAxios(initialToken));
    }
  }, []);

  const fetchProfile = async (ax) => {
    try {
      const res = await profileAPI.get(ax || authAxios);
      setProfile({
        username: res.data.username || '',
        email: res.data.email || '',
        avatar_url: res.data.avatar_url || '',
        university: res.data.university || '',
        department: res.data.department || '',
        city: res.data.city || '',
        language: res.data.language || 'english',
        level: res.data.level || '',
        study_goal: res.data.study_goal || '',
        exam_focus: res.data.exam_focus || '',
        streak: res.data.streak || 0,
        total_notes: res.data.total_notes || 0,
        topic_stats: res.data.topic_stats || {},
      });
      setIsStaff(!!res.data.is_staff);
    } catch (e) {}
  };

  const goToLogin = () => { setForm(EMPTY_FORM); setAuthError(''); setScreen('login'); };
  const goToRegister = () => { setForm(EMPTY_FORM); setAuthError(''); setScreen('register'); };

  const handleRegister = async () => {
    setAuthError('');
    try {
      const res = await authAPI.register(form);
      localStorage.setItem('access', res.data.access);
      localStorage.setItem('refresh', res.data.refresh);
      localStorage.setItem('username', res.data.username);
      setToken(res.data.access);
      setUsername(res.data.username);
      setIsStaff(!!res.data.is_staff);
      setIsNewUser(true);
      setForm(EMPTY_FORM);
      setScreen('profile');
    } catch (e) {
      setAuthError(e.response?.data?.error || 'Registration failed.');
    }
  };

  const handleLogin = async () => {
    setAuthError('');
    try {
      const res = await authAPI.login({ username: form.username, password: form.password });
      localStorage.setItem('access', res.data.access);
      localStorage.setItem('refresh', res.data.refresh);
      localStorage.setItem('username', res.data.username);
      const newToken = res.data.access;
      setToken(newToken);
      setUsername(res.data.username);
      setIsNewUser(false);
      setIsStaff(!!res.data.is_staff);
      const ax = makeAuthAxios(newToken);
      await fetchProfile(ax);
      setForm(EMPTY_FORM);
      setScreen('home');
    } catch (e) {
      setAuthError(e.response?.data?.error || 'Login failed.');
    }
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout(authAxios, localStorage.getItem('refresh'));
    } catch (e) {}
    localStorage.clear();
    setToken(null);
    setUsername(null);
    setNote('');
    setResult(null);
    setSelected({});
    setSubmitted(false);
    setScore(null);
    setHistory([]);
    setProfile(EMPTY_PROFILE);
    setForm(EMPTY_FORM);
    setIsStaff(false);
    setAdminData(null);
    setScreen('landing');
  };

  const handleSaveProfile = async () => {
    setProfileMsg('');
    try {
      await profileAPI.update(authAxios, profile);
      setProfileMsg('Profile saved!');
      setTimeout(() => { setProfileMsg(''); setIsNewUser(false); setScreen('home'); }, 1000);
    } catch (e) {
      setProfileMsg('Failed to save profile.');
    }
  };

  const handleAvatarUpload = async (url) => {
    setProfile(p => ({ ...p, avatar_url: url }));
    try {
      await profileAPI.update(authAxios, { avatar_url: url });
    } catch (e) {
      alert('Failed to save avatar.');
    }
  };

  const handleChangePassword = async (currentPw, newPw) => {
    await authAPI.changePassword(authAxios, { current_password: currentPw, new_password: newPw });
  };

  const handleExplain = async () => {
    if (!note) return alert('Paste your notes first!');
    setLoading(true);
    try {
      const res = await studyAPI.explain(authAxios, note);
      setResult(res.data);
      setSelected({});
      setSubmitted(false);
      setScore(null);
      setNote('');
      await fetchProfile();
      setScreen('explanation');
    } catch (e) { alert('AI error, try again!'); }
    setLoading(false);
  };

  const handleSubmitQuiz = async () => {
    if (Object.keys(selected).length === 0) return alert('Answer at least one question first.');
    try {
      const res = await studyAPI.submitQuiz(authAxios, result.id, selected);
      setScore(res.data.score);
      setSubmitted(true);
      await fetchProfile();
    } catch (e) { alert('Failed to submit quiz.'); }
  };

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await studyAPI.getHistory(authAxios);
      setHistory(res.data);
      setScreen('history');
    } catch (e) { alert('Could not load library'); }
    setLoading(false);
  };

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      await fetchProfile();
      const res = await studyAPI.getHistory(authAxios);
      setHistory(res.data);
      setScreen('dashboard');
    } catch (e) { alert('Could not load dashboard'); }
    setLoading(false);
  };

  const fetchAdminDashboard = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getAnalytics(authAxios);
      setAdminData(res.data);
      setScreen('admin');
    } catch (e) { alert('Could not load admin analytics'); }
    setLoading(false);
  };

  const clearHistory = async () => {
    if (!window.confirm('Clear all saved studies?')) return;
    await studyAPI.clearHistory(authAxios);
    setHistory([]);
  };

  const handleSelect = (qi, idx) => {
    if (!submitted) setSelected(prev => ({ ...prev, [qi]: idx }));
  };

  const weakTopics = Object.entries(profile.topic_stats || {})
    .filter(([, count]) => count >= 5)
    .map(([t]) => t);

  const showBottomNav = !AUTH_SCREENS.includes(screen) && (screen !== 'profile' || !isNewUser) && !['admin', 'settings'].includes(screen);

  if (loading) return <Loader />;

  return (
    <Layout centered={AUTH_SCREENS.includes(screen)} withBottomNav={showBottomNav}>
      <style>{`body, html, #root { margin: 0; padding: 0; width: 100%; } p, li { text-align: left; }`}</style>

      {!AUTH_SCREENS.includes(screen) && (
        <Navbar username={username} avatarUrl={profile.avatar_url} onProfile={() => { fetchProfile(); setIsNewUser(false); setScreen('profile'); }} />
      )}

      {screen === 'landing' && <Landing onLogin={goToLogin} onRegister={goToRegister} />}
      {screen === 'login' && <Login form={form} onChange={(k, v) => setForm(f => ({ ...f, [k]: v }))} onSubmit={handleLogin} onRegisterLink={goToRegister} error={authError} />}
      {screen === 'register' && <Register form={form} onChange={(k, v) => setForm(f => ({ ...f, [k]: v }))} onSubmit={handleRegister} onLoginLink={goToLogin} error={authError} />}
      {screen === 'profile' && (
        <Profile
          profile={profile}
          onChange={(k, v) => setProfile(p => ({ ...p, [k]: v }))}
          onSave={handleSaveProfile}
          onSkip={() => { setIsNewUser(false); setScreen('home'); }}
          onLogout={handleLogout}
          message={profileMsg}
          isNewUser={isNewUser}
          isStaff={isStaff}
          onAdmin={fetchAdminDashboard}
          onSettings={() => setScreen('settings')}
          onAvatarUpload={handleAvatarUpload}
        />
      )}
      {screen === 'settings' && <Settings onChangePassword={handleChangePassword} onBack={() => setScreen('profile')} />}
      {screen === 'home' && <Home onStudy={() => setScreen('input')} onLibrary={fetchHistory} onDashboard={fetchDashboard} profile={profile} weakTopics={weakTopics} />}
      {screen === 'input' && <Input note={note} onChange={setNote} onSubmit={handleExplain} onBack={() => setScreen('home')} loading={loading} />}
      {screen === 'explanation' && result && <Explanation result={result} onQuestions={() => setScreen('questions')} onHome={() => setScreen('home')} />}
      {screen === 'questions' && result && (
        <Questions
          questions={result.questions}
          selected={selected}
          onSelect={handleSelect}
          onBack={() => setScreen('explanation')}
          onSubmit={handleSubmitQuiz}
          submitted={submitted}
          score={score}
        />
      )}
      {screen === 'history' && <History history={history} onOpen={(s) => { setResult(s); setSelected({}); setSubmitted(!!s.score); setScore(s.score ?? null); setScreen('explanation'); }} onClear={clearHistory} onHome={() => setScreen('home')} />}
      {screen === 'dashboard' && <Dashboard profile={profile} notes={history} onHome={() => setScreen('home')} onStudy={() => setScreen('input')} />}
      {screen === 'admin' && <AdminDashboard data={adminData} onHome={() => setScreen('home')} />}

      {showBottomNav && (
        <BottomNav
          screen={screen}
          onHome={() => setScreen('home')}
          onStudy={() => setScreen('input')}
          onDashboard={fetchDashboard}
          onProfile={() => { fetchProfile(); setIsNewUser(false); setScreen('profile'); }}
        />
      )}
    </Layout>
  );
}
