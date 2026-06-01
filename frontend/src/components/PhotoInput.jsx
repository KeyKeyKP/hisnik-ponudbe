import { useState, useRef } from 'react';

export default function PhotoInput({ onSubmit }) {
  const [preview, setPreview] = useState(null);
  const [base64, setBase64] = useState(null);
  const fileRef = useRef();

  const handleFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target.result);
      // Remove data:image/...;base64, prefix
      setBase64(e.target.result.split(',')[1]);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    if (!base64) return;
    onSubmit({
      type: 'image',
      content: base64,
      context: 'foto_zapiska',
    });
  };

  return (
    <div>
      <p style={{ fontSize: 14, color: '#666', marginBottom: 12 }}>
        Slikaj ročni zapisek ali naloži fotografijo. AI bo prebral podatke.
      </p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button
          className="btn"
          style={{ flex: 1 }}
          onClick={() => {
            fileRef.current.setAttribute('capture', 'environment');
            fileRef.current.click();
          }}
        >
          📷 Slikaj
        </button>
        <button
          className="btn"
          style={{ flex: 1 }}
          onClick={() => {
            fileRef.current.removeAttribute('capture');
            fileRef.current.click();
          }}
        >
          📁 Naloži
        </button>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={e => handleFile(e.target.files[0])}
      />

      {preview && (
        <div style={{ marginBottom: 16 }}>
          <img
            src={preview}
            alt="Predogled zapiska"
            style={{ width: '100%', borderRadius: 8, border: '1px solid #e5e5e5' }}
          />
        </div>
      )}

      <button
        className="btn btn-primary"
        style={{ width: '100%' }}
        disabled={!base64}
        onClick={handleSubmit}
      >
        Analiziraj zapisek →
      </button>
    </div>
  );
}
