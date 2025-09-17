
import React, { useState, useEffect, useCallback } from 'react';
import { User, Role } from './types';
import { storageService } from './services/storageService';
import { initMockData } from './services/mockData';
import LoginComponent from './components/LoginComponent';
import AdminDashboard from './components/AdminDashboard';
import TeacherView from './components/TeacherView';
import Header from './components/Header';

// Initialize with mock data if it's the first run
initMockData();

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = storageService.get<User | null>('currentUser', null);
    setCurrentUser(user);
    setLoading(false);
  }, []);

  const handleLogin = (user: User) => {
    storageService.set('currentUser', user);
    setCurrentUser(user);
  };

  const handleLogout = useCallback(() => {
    storageService.remove('currentUser');
    setCurrentUser(null);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-sky-100">
        <div className="text-xl text-sky-800">Đang tải...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sky-100">
      <Header currentUser={currentUser} onLogout={handleLogout} />
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        {!currentUser ? (
          <LoginComponent onLogin={handleLogin} />
        ) : currentUser.role === Role.ADMIN ? (
          <AdminDashboard />
        ) : (
          <TeacherView currentUser={currentUser} />
        )}
      </main>
    </div>
  );
};

export default App;
