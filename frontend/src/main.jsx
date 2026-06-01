import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App';
import Home from './pages/Home';
import NovaInput from './pages/NovaInput';
import PregledPostavk from './pages/PregledPostavk';
import './app.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />}>
          <Route index element={<Home />} />
          <Route path="nova/:type" element={<NovaInput />} />
          <Route path="pregled" element={<PregledPostavk />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
