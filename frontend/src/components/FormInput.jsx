import { useState } from 'react';

const ENOTE = ['kos', 'ura', 'm²', 'm', 'kg', 'komplet', 'pavšal'];

const emptyPostavka = () => ({
  id: crypto.randomUUID(),
  opis: '',
  kolicina: 1,
  enota: 'kos',
  cena_enoto: 0,
});

export default function FormInput({ onSubmit }) {
  const [stranka, setStranka] = useState({ ime: '', naslov: '', email: '', telefon: '' });
  const [postavke, setPostavke] = useState([emptyPostavka()]);
  const [opombe, setOpombe] = useState('');

  const updatePostavka = (index, field, value) => {
    setPostavke(prev => prev.map((p, i) =>
      i === index ? { ...p, [field]: value } : p
    ));
  };

  const addPostavka = () => {
    setPostavke(prev => [...prev, emptyPostavka()]);
  };

  const removePostavka = (index) => {
    setPostavke(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    const validPostavke = postavke.filter(p => p.opis.trim());
    if (validPostavke.length === 0) return;

    // Obrazec gre direktno na pregled, brez AI
    onSubmit({
      stranka,
      postavke: validPostavke.map(p => ({
        ...p,
        kolicina: parseFloat(p.kolicina) || 1,
        cena_enoto: parseFloat(p.cena_enoto) || 0,
      })),
      opombe,
    });
  };

  return (
    <div>
      {/* Stranka */}
      <div className="section-title">Stranka</div>
      <div className="form-group">
        <label className="form-label">Ime / podjetje</label>
        <input
          type="text" value={stranka.ime}
          onChange={e => setStranka(s => ({ ...s, ime: e.target.value }))}
        />
      </div>
      <div className="form-group">
        <label className="form-label">Naslov</label>
        <input
          type="text" value={stranka.naslov}
          onChange={e => setStranka(s => ({ ...s, naslov: e.target.value }))}
        />
      </div>

      {/* Postavke */}
      <div className="section-title">Postavke</div>
      {postavke.map((p, i) => (
        <div key={p.id} style={{
          padding: 12, marginBottom: 8,
          border: '1px solid #e5e5e5', borderRadius: 8
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 500 }}>Postavka {i + 1}</span>
            {postavke.length > 1 && (
              <button
                className="btn-back"
                onClick={() => removePostavka(i)}
                style={{ color: '#c00', fontSize: 13 }}
              >
                Odstrani
              </button>
            )}
          </div>
          <div className="form-group">
            <input
              type="text" value={p.opis}
              onChange={e => updatePostavka(i, 'opis', e.target.value)}
              placeholder="Opis dela ali materiala"
            />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Količina</label>
              <input
                type="number" value={p.kolicina} min="0" step="0.5"
                onChange={e => updatePostavka(i, 'kolicina', e.target.value)}
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Enota</label>
              <select
                value={p.enota}
                onChange={e => updatePostavka(i, 'enota', e.target.value)}
              >
                {ENOTE.map(e => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">€/enoto</label>
              <input
                type="number" value={p.cena_enoto} min="0" step="0.50"
                onChange={e => updatePostavka(i, 'cena_enoto', e.target.value)}
              />
            </div>
          </div>
        </div>
      ))}

      <button className="btn" style={{ width: '100%', marginBottom: 16 }} onClick={addPostavka}>
        + Dodaj postavko
      </button>

      {/* Opombe */}
      <div className="form-group">
        <label className="form-label">Opombe</label>
        <textarea
          value={opombe}
          onChange={e => setOpombe(e.target.value)}
          placeholder="Dodatne opombe..."
          rows={3}
        />
      </div>

      <button
        className="btn btn-primary"
        style={{ width: '100%' }}
        onClick={handleSubmit}
      >
        Na pregled →
      </button>
    </div>
  );
}
