import { useState } from 'react';

export default function EmailInput({ onSubmit }) {
  const [text, setText] = useState('');

  const handleSubmit = () => {
    if (!text.trim()) return;
    onSubmit({
      type: 'text',
      content: text,
      context: 'email',
    });
  };

  return (
    <div>
      <p style={{ fontSize: 14, color: '#666', marginBottom: 12 }}>
        Prilepi email ali SMS sporočilo od stranke. AI bo prebral zahteve
        in pripravil postavke.
      </p>

      <div className="form-group">
        <label className="form-label">Sporočilo stranke</label>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder={"Npr:\nPozdravljeni, rad bi zamenjal mešalno baterijo v kopalnici in popravil odtok pod umivalnikom. Prosim za ponudbo.\nLp, Janez Novak\nCankarjeva 12, Koper\n041 123 456"}
          rows={8}
        />
      </div>

      <button
        className="btn btn-primary"
        style={{ width: '100%' }}
        disabled={!text.trim()}
        onClick={handleSubmit}
      >
        Analiziraj sporočilo →
      </button>
    </div>
  );
}
