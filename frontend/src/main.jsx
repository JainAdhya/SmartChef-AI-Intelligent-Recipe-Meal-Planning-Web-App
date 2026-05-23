import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import RecipeProvider from './context/RecipeProvider'; // Your provider
import { ToastProvider } from './context/ToastContext';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ToastProvider>
      <RecipeProvider>
        <App />
      </RecipeProvider>
    </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>
);