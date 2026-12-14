import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './AuthContext';
import { authAPI, getAPIError } from './api';

import useProfile from './hooks/useProfile';
import useStudy from './hooks/useStudy';
import useHistory from './hooks/useHistory';
import useAdmin from './hooks/useAdmin';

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

const EMPTY_FORM = {
  identifier: '',
  username: '',
  first_name: '',
  last_name: '',
  email: '',
  phone_number: '',
  password: '',
  confirm_password: '',
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

function AppContent() {
  const auth = useAuth();

  return auth.isAuthenticated
    ? <AuthenticatedApp />
    : <PublicApp />;
}

function PublicApp() {
  const auth = useAuth();

  const [screen, setScreen] = useState('landing');
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = (destination) => {
    setForm(EMPTY_FORM);
    setError('');
    setScreen(destination);
  };

  const updateField = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleLogin = async () => {
    if (loading) return;

    setLoading(true);
    setError('');

    try {
      await auth.login(
        form.identifier || form.username,
        form.password
      );
    } catch (err) {
      setError(getAPIError(err, 'Login failed.'));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (loading) return;

    setLoading(true);
    setError('');

    try {
      const payload = {
        first_name: form.first_name,
        last_name: form.last_name,
        username: form.username,
        email: form.email,
        password: form.password,
        confirm_password: form.confirm_password,
      };

      if (form.phone_number.trim()) {
        payload.phone_number = form.phone_number.trim();
      }

      await auth.register(payload);
    } catch (err) {
      setError(getAPIError(err, 'Registration failed.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout centered={AUTH_SCREENS.includes(screen)}>
      {screen === 'landing' && (
        <Landing
          onLogin={() => navigate('login')}
          onRegister={() => navigate('register')}
        />
      )}

      {screen === 'login' && (
        <Login
          form={form}
          onChange={updateField}
          onSubmit={handleLogin}
          onRegisterLink={() => navigate('register')}
          error={error}
          loading={loading}
        />
      )}

      {screen === 'register' && (
        <Register
          form={form}
          onChange={updateField}
          onSubmit={handleRegister}
          onLoginLink={() => navigate('login')}
          error={error}
          loading={loading}
        />
      )}
    </Layout>
  );
}

function AuthenticatedApp() {
  const auth = useAuth();
  const profile = useProfile();
  const study = useStudy();
  const library = useHistory();
  const admin = useAdmin();

  const [screen, setScreen] = useState('home');
  const [initializing, setInitializing] = useState(true);
  const [startupError, setStartupError] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);

  const { fetchProfile } = profile;
  const { setUser } = auth;

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      const data = await fetchProfile();

      if (!active) return;

      if (data) {
        setUser(data);

        if (!data.department && !data.level) {
          setIsNewUser(true);
          setScreen('profile');
        }
      } else {
        setStartupError('Could not load your profile.');
      }

      setInitializing(false);
    };

    initialize();

    return () => {
      active = false;
    };
  }, [fetchProfile, setUser]);

  const handleLogout = async () => {
    try {
      await auth.logout();
    } catch {
      // The local session is cleared by AuthContext.
    }
  };

  const openProfile = async () => {
    setIsNewUser(false);
    setScreen('profile');
    await profile.fetchProfile();
  };

  const handleSaveProfile = async () => {
    if (await profile.saveProfile()) {
      setIsNewUser(false);
      setScreen('home');
    }
  };

  const handleChangePassword = async (
    oldPassword,
    newPassword,
    confirmPassword = newPassword
  ) => {
    await authAPI.changePassword(auth.authAxios, {
      old_password: oldPassword,
      new_password: newPassword,
      confirm_password: confirmPassword,
    });

    auth.clearSession();
  };

  const handleExplain = async () => {
    if (await study.explain()) {
      setScreen('explanation');
      await profile.fetchProfile();
    }
  };

  const handleSubmitQuiz = async () => {
    if (await study.submitQuiz()) {
      await profile.fetchProfile();
    }
  };

  const openLibrary = async () => {
    setScreen('history');
    await library.fetchHistory();
  };

  const openSavedStudy = async (summary) => {
    const data = await library.openStudy(summary.id);

    if (data) {
      study.restoreStudy(data);
      setScreen('explanation');
    }
  };

  const openDashboard = async () => {
    setScreen('dashboard');

    await Promise.all([
      profile.fetchProfile(),
      library.fetchHistory(),
    ]);
  };

  const openAdmin = async () => {
    if (!profile.profile.is_staff) return;

    setScreen('admin');
    await admin.fetchAnalytics();
  };

  const clearHistory = async () => {
    if (!window.confirm('Clear all saved studies?')) {
      return;
    }

    await library.clearHistory();
  };

  const deleteStudy = async (id) => {
    if (!window.confirm('Delete this saved study?')) {
      return;
    }

    await library.deleteStudy(id);
  };

  const weakTopics = Object.entries(
    profile.profile.topic_performance || {}
  )
    .filter(([, performance]) =>
      performance.attempts > 0 &&
      performance.average_score < 50
    )
    .map(([topic]) => topic);

  const showBottomNav =
    !(screen === 'profile' && isNewUser) &&
    !['admin', 'settings'].includes(screen);

  if (initializing) return <Loader startup />;

  if (startupError) {
    return (
      <Layout centered>
        <p role="alert">{startupError}</p>
        <button onClick={() => window.location.reload()}>
          Retry
        </button>
        <button onClick={handleLogout}>
          Log out
        </button>
      </Layout>
    );
  }

  const screenError =
    ['input', 'questions'].includes(screen)
      ? study.error
      : ['history', 'dashboard'].includes(screen)
        ? library.error || profile.error
        : screen === 'admin'
          ? admin.error
          : '';

  return (
    <Layout withBottomNav={showBottomNav}>
      <Navbar
        username={profile.profile.username}
        avatarUrl={profile.profile.avatar_url}
        onProfile={openProfile}
      />

      {screenError && (
        <p role="alert">{screenError}</p>
      )}

      {screen === 'home' && (
        <Home
          profile={profile.profile}
          weakTopics={weakTopics}
          onStudy={() => setScreen('input')}
          onLibrary={openLibrary}
          onDashboard={openDashboard}
        />
      )}

      {screen === 'profile' && (
        <Profile
          profile={profile.profile}
          onChange={profile.updateField}
          onSave={handleSaveProfile}
          onSkip={() => {
            setIsNewUser(false);
            setScreen('home');
          }}
          onLogout={handleLogout}
          message={profile.error || profile.message}
          saving={profile.saving}
          isNewUser={isNewUser}
          isStaff={profile.profile.is_staff}
          onAdmin={openAdmin}
          onSettings={() => setScreen('settings')}
          onAvatarUpload={profile.updateAvatar}
        />
      )}

      {screen === 'settings' && (
        <Settings
          onChangePassword={handleChangePassword}
          onBack={() => setScreen('profile')}
        />
      )}

      {screen === 'input' && (
        <Input
          note={study.note}
          onChange={study.setNote}
          onSubmit={handleExplain}
          onBack={() => setScreen('home')}
          loading={study.generating}
        />
      )}

      {screen === 'explanation' && study.result && (
        <Explanation
          result={study.result}
          onQuestions={() => setScreen('questions')}
          onHome={() => setScreen('home')}
        />
      )}

      {screen === 'questions' && study.result && (
        <Questions
          questions={study.result.questions}
          selected={study.selected}
          onSelect={study.selectAnswer}
          onBack={() => setScreen('explanation')}
          onSubmit={handleSubmitQuiz}
          submitted={study.submitted}
          submitting={study.submitting}
          score={study.score}
          quizResults={study.result.quiz_results}
        />
      )}

      {screen === 'history' && (
        library.loading ? <Loader /> : (
          <History
            history={library.history}
            onOpen={openSavedStudy}
            onClear={clearHistory}
            onDelete={deleteStudy}
            deleting={library.deleting}
            onHome={() => setScreen('home')}
          />
        )
      )}

      {screen === 'dashboard' && (
        library.loading || profile.loading
          ? <Loader />
          : <Dashboard
              profile={profile.profile}
              notes={library.history}
              onHome={() => setScreen('home')}
              onStudy={() => setScreen('input')}
            />
      )}

      {screen === 'admin' && (
        admin.loading ? <Loader /> : (
          admin.adminData && (
            <AdminDashboard
              data={admin.adminData}
              onHome={() => setScreen('home')}
            />
          )
        )
      )}

      {showBottomNav && (
        <BottomNav
          screen={screen}
          onHome={() => setScreen('home')}
          onStudy={() => setScreen('input')}
          onDashboard={openDashboard}
          onProfile={openProfile}
        />
      )}
    </Layout>
  );
}
