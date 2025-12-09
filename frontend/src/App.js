// Ana uygulama bileşeni - Kullanıcı ve yönetici görünümlerini yönetir
import React, { useState } from 'react';
import './App.css';
import UserView from './components/UserView';
import AdminView from './components/AdminView';

function App() {
  // Kullanıcı tipini belirlemek için state (user/admin)
  const [userType, setUserType] = useState('user');
  
  // Kullanıcı bilgileri (gerçek uygulamada login sistemi olmalı)
  const [currentUser] = useState({
    id: 'user1',
    name: 'Ahmet Yılmaz',
    apartmentNumber: '5A'
  });

  return (
    <div className="App">
      {/* Üst menü - Kullanıcı/Yönetici geçişi */}
      <header className="app-header">
        <h1>🏢 Apartman Şikayet Sistemi</h1>
        <div className="user-type-selector">
          <button 
            className={userType === 'user' ? 'active' : ''}
            onClick={() => setUserType('user')}
          >
            Kullanıcı Görünümü
          </button>
          <button 
            className={userType === 'admin' ? 'active' : ''}
            onClick={() => setUserType('admin')}
          >
            Yönetici Görünümü
          </button>
        </div>
      </header>

      {/* Kullanıcı veya yönetici görünümünü göster */}
      <main className="app-main">
        {userType === 'user' ? (
          <UserView user={currentUser} />
        ) : (
          <AdminView />
        )}
      </main>
    </div>
  );
}

export default App;


