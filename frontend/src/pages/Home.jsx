import { Link } from 'react-router-dom';
import { getPonudbe } from '../api/storage';

export default function Home() {
  const ponudbe = getPonudbe().slice(0, 5);

  return (
    <div>
      <h2 style={{ fontSize: 16, marginBottom: 16 }}>Nova ponudba</h2>

      <div className="input-grid">
        <Link to="/nova/foto" className="input-card">
          <span className="icon">📷</span>
          <span className="label">Foto / scan</span>
          <span className="hint">Slika zapiska</span>
        </Link>
        <Link to="/nova/govor" className="input-card">
          <span className="icon">🎤</span>
          <span className="label">Govor</span>
          <span className="hint">Nadiktiraj</span>
        </Link>
        <Link to="/nova/obrazec" className="input-card">
          <span className="icon">📝</span>
          <span className="label">Obrazec</span>
          <span className="hint">Ročni vnos</span>
        </Link>
        <Link to="/nova/email" className="input-card">
          <span className="icon">✉️</span>
          <span className="label">Email / SMS</span>
          <span className="hint">Prilepi sporočilo</span>
        </Link>
      </div>

      <div className="section-title">Zadnje ponudbe</div>
      {ponudbe.length === 0 ? (
        <div className="empty">Še ni ponudb. Ustvari prvo!</div>
      ) : (
        ponudbe.map(p => (
          <Link
            key={p.id}
            to="/pregled"
            state={{ ponudba: p }}
            className="recent-item"
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <div>
              <div className="info">{p.stevilka} — {p.stranka?.ime || 'Neznana stranka'}</div>
              <div className="sub">
                {p.postavke?.length || 0} postavk · {p.datum}
              </div>
            </div>
            <span className={`badge badge-${p.status}`}>{p.status}</span>
          </Link>
        ))
      )}
    </div>
  );
}
