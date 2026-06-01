import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PostavkeEditor from '../components/PostavkeEditor';
import { generateDocx } from '../api/worker';
import { savePonudba, getNextStevilka } from '../api/storage';

export default function PregledPostavk() {
  const location = useLocation();
  const navigate = useNavigate();
  const incoming = location.state?.extracted || location.state?.ponudba;

  const [ponudba, setPonudba] = useState(() => {
    if (incoming?.stevilka) return incoming; // existing ponudba
    const stevilka = getNextStevilka();
    return {
      id: crypto.randomUUID(),
      stevilka,
      stranka: incoming?.stranka || { ime: '', naslov: '', email: '', telefon: '' },
      datum: new Date().toISOString().split('T')[0],
      veljavnost_dni: 30,
      ddv_stopnja: 22,
      postavke: incoming?.postavke || [],
      opombe: incoming?.opombe || '',
      status: 'osnutek',
      created_at: new Date().toISOString(),
    };
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);

  const updateField = (field, value) => {
    setPonudba(p => ({ ...p, [field]: value }));
    setSaved(false);
  };

  const updateStranka = (field, value) => {
    setPonudba(p => ({ ...p, stranka: { ...p.stranka, [field]: value } }));
    setSaved(false);
  };

  const handleSave = () => {
    savePonudba(ponudba);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      savePonudba({ ...ponudba, status: 'poslano' });
      const blob = await generateDocx(ponudba);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${ponudba.stevilka}.docx`;
      a.click();
      URL.revokeObjectURL(url);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Napaka pri generiranju dokumenta.');
      setLoading(false);
    }
  };

  // Izračun skupaj
  const skupajBrezDDV = ponudba.postavke.reduce(
    (sum, p) => sum + (p.kolicina * p.cena_enoto), 0
  );
  const ddv = skupajBrezDDV * (ponudba.ddv_stopnja / 100);
  const skupajZDDV = skupajBrezDDV + ddv;

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
        <div>Generiram ponudbo...</div>
      </div>
    );
  }

  return (
    <div>
      <h2 style={{ fontSize: 16, marginBottom: 4 }}>{ponudba.stevilka}</h2>

      {error && <div className="alert alert-error">{error}</div>}
      {saved && <div className="alert alert-success">Shranjeno!</div>}

      {/* Stranka */}
      <div className="section-title">Stranka</div>
      <div className="form-group">
        <label className="form-label">Ime / podjetje</label>
        <input
          type="text" value={ponudba.stranka.ime}
          onChange={e => updateStranka('ime', e.target.value)}
          placeholder="Janez Novak"
        />
      </div>
      <div className="form-group">
        <label className="form-label">Naslov</label>
        <input
          type="text" value={ponudba.stranka.naslov}
          onChange={e => updateStranka('naslov', e.target.value)}
          placeholder="Cankarjeva 12, 6000 Koper"
        />
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label">Telefon</label>
          <input
            type="tel" value={ponudba.stranka.telefon}
            onChange={e => updateStranka('telefon', e.target.value)}
            placeholder="041 123 456"
          />
        </div>
        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label">Email</label>
          <input
            type="email" value={ponudba.stranka.email}
            onChange={e => updateStranka('email', e.target.value)}
            placeholder="janez@mail.com"
          />
        </div>
      </div>

      {/* Datum in veljavnost */}
      <div style={{ display: 'flex', gap: 8 }}>
        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label">Datum ponudbe</label>
          <input
            type="date" value={ponudba.datum}
            onChange={e => updateField('datum', e.target.value)}
          />
        </div>
        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label">Veljavnost (dni)</label>
          <input
            type="number" value={ponudba.veljavnost_dni}
            onChange={e => updateField('veljavnost_dni', parseInt(e.target.value) || 30)}
          />
        </div>
      </div>

      {/* Postavke */}
      <PostavkeEditor
        postavke={ponudba.postavke}
        onChange={postavke => { updateField('postavke', postavke); }}
      />

      {/* Seštevek */}
      <table className="postavke-table" style={{ marginTop: 12 }}>
        <tbody>
          <tr>
            <td>Skupaj brez DDV</td>
            <td className="num">{skupajBrezDDV.toFixed(2)} €</td>
          </tr>
          <tr>
            <td>DDV {ponudba.ddv_stopnja}%</td>
            <td className="num">{ddv.toFixed(2)} €</td>
          </tr>
          <tr className="total-row">
            <td>Skupaj z DDV</td>
            <td className="num">{skupajZDDV.toFixed(2)} €</td>
          </tr>
        </tbody>
      </table>

      {/* Opombe */}
      <div className="section-title">Opombe</div>
      <textarea
        value={ponudba.opombe}
        onChange={e => updateField('opombe', e.target.value)}
        placeholder="Veljavnost ponudbe 30 dni. Material po dejanski porabi."
      />

      {/* Actions */}
      <div className="action-bar">
        <button className="btn" onClick={handleSave}>
          💾 Shrani
        </button>
        <button className="btn btn-primary" onClick={handleGenerate}>
          📄 Generiraj .docx
        </button>
      </div>
    </div>
  );
}
