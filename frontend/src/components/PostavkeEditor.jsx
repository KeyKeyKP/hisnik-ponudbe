import { useState } from 'react';

const ENOTE = ['kos', 'ura', 'm²', 'm', 'kg', 'komplet', 'pavšal'];

export default function PostavkeEditor({ postavke, onChange }) {
  const [editingId, setEditingId] = useState(null);

  const updatePostavka = (id, field, value) => {
    onChange(postavke.map(p =>
      p.id === id ? { ...p, [field]: value } : p
    ));
  };

  const addPostavka = () => {
    const nova = {
      id: crypto.randomUUID(),
      opis: '',
      kolicina: 1,
      enota: 'kos',
      cena_enoto: 0,
    };
    onChange([...postavke, nova]);
    setEditingId(nova.id);
  };

  const removePostavka = (id) => {
    onChange(postavke.filter(p => p.id !== id));
    setEditingId(null);
  };

  return (
    <div>
      <div className="section-title">Postavke</div>

      {postavke.length === 0 ? (
        <div className="empty">Ni postavk. Dodaj prvo.</div>
      ) : (
        postavke.map((p, i) => (
          <div
            key={p.id}
            style={{
              padding: 10,
              marginBottom: 6,
              border: '1px solid #e5e5e5',
              borderRadius: 8,
              background: editingId === p.id ? '#fafafa' : '#fff',
            }}
          >
            {editingId === p.id ? (
              /* Edit mode */
              <div>
                <div className="form-group">
                  <input
                    type="text"
                    value={p.opis}
                    onChange={e => updatePostavka(p.id, 'opis', e.target.value)}
                    placeholder="Opis dela"
                    autoFocus
                  />
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    type="number" value={p.kolicina} min="0" step="0.5"
                    onChange={e => updatePostavka(p.id, 'kolicina', parseFloat(e.target.value) || 0)}
                    style={{ flex: 1 }}
                  />
                  <select
                    value={p.enota}
                    onChange={e => updatePostavka(p.id, 'enota', e.target.value)}
                    style={{ flex: 1 }}
                  >
                    {ENOTE.map(e => <option key={e} value={e}>{e}</option>)}
                  </select>
                  <input
                    type="number" value={p.cena_enoto} min="0" step="0.50"
                    onChange={e => updatePostavka(p.id, 'cena_enoto', parseFloat(e.target.value) || 0)}
                    style={{ flex: 1 }}
                    placeholder="€"
                  />
                </div>
                <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                  <button className="btn" style={{ flex: 1, minHeight: 36, fontSize: 13 }}
                    onClick={() => setEditingId(null)}>
                    ✓ Končaj
                  </button>
                  <button className="btn btn-danger" style={{ minHeight: 36, fontSize: 13 }}
                    onClick={() => removePostavka(p.id)}>
                    🗑
                  </button>
                </div>
              </div>
            ) : (
              /* Display mode */
              <div
                onClick={() => setEditingId(p.id)}
                style={{ cursor: 'pointer' }}
              >
                <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>
                  {i + 1}. {p.opis || '(brez opisa)'}
                </div>
                <div style={{ fontSize: 13, color: '#666' }}>
                  {p.kolicina} {p.enota} × {Number(p.cena_enoto).toFixed(2)} € = {' '}
                  <strong>{(p.kolicina * p.cena_enoto).toFixed(2)} €</strong>
                </div>
              </div>
            )}
          </div>
        ))
      )}

      <button className="btn" style={{ width: '100%', marginTop: 8 }} onClick={addPostavka}>
        + Dodaj postavko
      </button>
    </div>
  );
}
