// React uygulamasının giriş noktası
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

// React uygulamasını DOM'a render et
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);


