import React from 'react';
import ReactDOM from 'react-dom/client';

// Global styles
import './styles/global.css';
import './styles/layout.css';
import './styles/components.css';

// Page-specific styles
import './styles/pages/login.css';
import './styles/pages/home.css';
import './styles/pages/relatorios.css';
import './styles/pages/configuracoes.css';

// React Datepicker styles
import 'react-datepicker/dist/react-datepicker.css';

import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
