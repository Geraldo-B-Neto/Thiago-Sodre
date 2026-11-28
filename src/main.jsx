import React from 'react';
import ReactDOM from 'react-dom/client';
/* Estilos globais antes dos componentes, para que o CSS de cada componente prevaleça. */
import './styles/tokens.css';
import './styles/global.css';
import './styles/motion.css';
import './styles/animations.css';
import App from './App.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
