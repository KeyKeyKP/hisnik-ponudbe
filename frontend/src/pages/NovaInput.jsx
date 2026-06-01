import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import PhotoInput from '../components/PhotoInput';
import VoiceInput from '../components/VoiceInput';
import FormInput from '../components/FormInput';
import EmailInput from '../components/EmailInput';
import { extractPostavke } from '../api/worker';

const TITLES = {
  foto: 'Foto / scan zapiska',
  govor: 'Glasovni vnos',
  obrazec: 'Ročni vnos postavk',
  email: 'Email / SMS sporočilo',
};

export default function NovaInput() {
  const { type } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleExtract = async (payload) => {
    // Obrazec ne gre skozi AI — direktno na pregled
    if (type === 'obrazec') {
      navigate('/pregled', { state: { extracted: payload } });
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await extractPostavke(payload);
      navigate('/pregled', { state: { extracted: result } });
    } catch (err) {
      setError(err.message || 'Napaka pri ekstrakciji. Poskusi znova.');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
        <div>AI analizira podatke...</div>
      </div>
    );
  }

  return (
    <div>
      <h2 style={{ fontSize: 16, marginBottom: 16 }}>{TITLES[type] || 'Vnos'}</h2>

      {error && <div className="alert alert-error">{error}</div>}

      {type === 'foto' && <PhotoInput onSubmit={handleExtract} />}
      {type === 'govor' && <VoiceInput onSubmit={handleExtract} />}
      {type === 'obrazec' && <FormInput onSubmit={handleExtract} />}
      {type === 'email' && <EmailInput onSubmit={handleExtract} />}
    </div>
  );
}
