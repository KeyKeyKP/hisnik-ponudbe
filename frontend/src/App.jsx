import { Outlet, useNavigate, useLocation } from 'react-router-dom';

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div className="app">
      <header className="app-header">
        {!isHome && (
          <button className="btn-back" onClick={() => navigate(-1)}>
            ← Nazaj
          </button>
        )}
        <h1 className="app-title" onClick={() => navigate('/')}>
          🔧 Hišnik Ponudbe
        </h1>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
