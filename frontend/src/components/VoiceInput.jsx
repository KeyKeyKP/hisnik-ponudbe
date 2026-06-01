import { useState, useRef } from 'react';

export default function VoiceInput({ onSubmit }) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [supported, setSupported] = useState(
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
  );
  const recognitionRef = useRef(null);

  const startRecording = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'sl-SI';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let text = '';
      for (let i = 0; i < event.results.length; i++) {
        text += event.results[i][0].transcript;
      }
      setTranscript(text);
    };

    recognition.onerror = (event) => {
      console.error('Speech error:', event.error);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleSubmit = () => {
    if (!transcript.trim()) return;
    onSubmit({
      type: 'text',
      content: transcript,
      context: 'govor',
    });
  };

  if (!supported) {
    return (
      <div className="alert alert-error">
        Glasovno prepoznavanje ni podprto v tem brskalniku.
        Uporabi Chrome na telefonu.
      </div>
    );
  }

  return (
    <div>
      <p style={{ fontSize: 14, color: '#666', marginBottom: 12 }}>
        Nadiktiraj opis del. Govori počasi in jasno.
      </p>

      {isRecording && (
        <div className="recording">
          <div className="recording-dot" />
          <span style={{ fontSize: 14 }}>Snemam... Govori.</span>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {!isRecording ? (
          <button className="btn" style={{ flex: 1 }} onClick={startRecording}>
            🎤 Začni snemanje
          </button>
        ) : (
          <button className="btn btn-danger" style={{ flex: 1 }} onClick={stopRecording}>
            ⏹ Ustavi
          </button>
        )}
      </div>

      <div className="form-group">
        <label className="form-label">Transkript (uredi po potrebi)</label>
        <textarea
          value={transcript}
          onChange={e => setTranscript(e.target.value)}
          placeholder="Tukaj se bo pojavil prepis govora..."
          rows={6}
        />
      </div>

      <button
        className="btn btn-primary"
        style={{ width: '100%' }}
        disabled={!transcript.trim()}
        onClick={handleSubmit}
      >
        Analiziraj transkript →
      </button>
    </div>
  );
}
