import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import StorefrontLayout from './components/StorefrontLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <StorefrontLayout>
      <HomePage />
    </StorefrontLayout>
  </StrictMode>,
);
