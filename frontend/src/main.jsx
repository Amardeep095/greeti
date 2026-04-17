import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import './styles/globals.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1A1410',
            color: '#E8C97A',
            border: '1px solid rgba(201,150,58,0.3)',
            fontFamily: 'Jost, sans-serif',
            fontSize: '0.85rem',
            letterSpacing: '0.02em',
          },
          success: {
            iconTheme: { primary: '#C9963A', secondary: '#1A1410' },
          },
          error: {
            iconTheme: { primary: '#E53E3E', secondary: '#1A1410' },
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
