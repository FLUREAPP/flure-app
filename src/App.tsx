import React, { useState, useEffect } from 'react';
import { auth, getAuthHeader, firebaseSignOut } from './lib/firebaseClient';
import { onAuthStateChanged } from 'firebase/auth';
import { UserProfile } from './types';
import { Navbar } from './components/Navbar';
import { Splash } from './components/Splash';
import { LandingView } from './views/LandingView';
import { RegisterView } from './views/RegisterView';
import { LoginView } from './views/LoginView';
import { CompleteProfileView } from './views/CompleteProfileView';
import { FeedView } from './views/FeedView';
import { ProfileView } from './views/ProfileView';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'landing' | 'login' | 'register' | 'complete-profile' | 'feed' | 'profile'>('landing');

  // Initial Splash Screen Timer
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  // Fetch current user details from server
  const fetchCurrentUser = async () => {
    try {
      const headers = await getAuthHeader();
      if (!headers.Authorization) {
        setUser(null);
        setLoading(false);
        return;
      }

      const res = await fetch('/api/user/me', { headers });
      if (res.ok) {
        const data = await res.json();
        const userData: UserProfile = data.user;
        setUser(userData);

        if (!userData.profileCompleted) {
          setView('complete-profile');
        } else if (view === 'landing' || view === 'login' || view === 'register') {
          setView('feed');
        }
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error('Error fetching current user:', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        await fetchCurrentUser();
      } else {
        setUser(null);
        setLoading(false);
        setView((prev) => (prev === 'login' || prev === 'register' ? prev : 'landing'));
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await firebaseSignOut(auth);
      setUser(null);
      setView('landing');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  if (showSplash || loading) {
    return <Splash />;
  }

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#0B1F41] flex flex-col font-sans">
      <Navbar
        user={user}
        activeTab={view === 'profile' ? 'profile' : 'feed'}
        setActiveTab={(tab) => setView(tab)}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {view === 'landing' && (
          <LandingView
            onLoginClick={() => setView('login')}
            onRegisterClick={() => setView('register')}
          />
        )}

        {view === 'register' && (
          <RegisterView
            onSuccess={() => {
              fetchCurrentUser();
            }}
            onSwitchToLogin={() => setView('login')}
          />
        )}

        {view === 'login' && (
          <LoginView
            onSuccess={() => {
              fetchCurrentUser();
            }}
            onSwitchToRegister={() => setView('register')}
          />
        )}

        {view === 'complete-profile' && (
          <CompleteProfileView
            onComplete={() => {
              fetchCurrentUser();
              setView('feed');
            }}
          />
        )}

        {view === 'feed' && user && <FeedView user={user} />}

        {view === 'profile' && user && <ProfileView user={user} />}
      </main>
    </div>
  );
}
