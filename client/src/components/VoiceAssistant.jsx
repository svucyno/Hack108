import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const commandMaps = {
  farmer: {
    'add product': '/farmer/add-product', 'పంట జోడించు': '/farmer/add-product', 'उत्पाद जोड़ो': '/farmer/add-product',
    'show products': '/farmer/products', 'products': '/farmer/products', 'పంటలు': '/farmer/products', 'उत्पाद': '/farmer/products',
    'show orders': '/farmer/orders', 'orders': '/farmer/orders', 'ఆర్డర్': '/farmer/orders', 'ऑर्डर': '/farmer/orders',
    'check earnings': '/farmer/analytics', 'earnings': '/farmer/analytics', 'ఆదాయం': '/farmer/analytics', 'कमाई': '/farmer/analytics',
    'view reviews': '/farmer/reviews', 'reviews': '/farmer/reviews', 'సమీక్షలు': '/farmer/reviews', 'समीक्षा': '/farmer/reviews',
    'dashboard': '/farmer', 'home': '/farmer',
  },
  consumer: {
    'show vegetables': '/consumer/products', 'vegetables': '/consumer/products', 'కూరగాయలు': '/consumer/products', 'सब्जी': '/consumer/products',
    'browse': '/consumer/products', 'products': '/consumer/products',
    'open cart': '/consumer/cart', 'cart': '/consumer/cart', 'కార్ట్': '/consumer/cart', 'कार्ट': '/consumer/cart',
    'track orders': '/consumer/orders', 'orders': '/consumer/orders', 'ఆర్డర్': '/consumer/orders', 'ऑर्डर': '/consumer/orders',
    'dashboard': '/consumer', 'home': '/consumer',
  },
  admin: {
    'show users': '/admin/users', 'users': '/admin/users', 'వినియోగదారులు': '/admin/users', 'उपयोगकर्ता': '/admin/users',
    'verify farmers': '/admin/verify', 'verify': '/admin/verify', 'ధృవీకరణ': '/admin/verify', 'सत्यापन': '/admin/verify',
    'view analytics': '/admin/analytics', 'analytics': '/admin/analytics',
    'check complaints': '/admin/complaints', 'complaints': '/admin/complaints',
    'dashboard': '/admin', 'home': '/admin',
  },
  delivery: {
    'show orders': '/delivery/orders', 'orders': '/delivery/orders', 'deliveries': '/delivery/orders',
    'dashboard': '/delivery', 'home': '/delivery',
  },
};

const fillerWords = ['open', 'show', 'go to', 'navigate', 'take me to', 'please', 'can you', 'i want to'];

function normalizeCommand(text) {
  let normalized = text.toLowerCase().trim();
  fillerWords.forEach(word => {
    normalized = normalized.replace(new RegExp(`\\b${word}\\b`, 'gi'), '');
  });
  return normalized.trim();
}

export default function VoiceAssistant({ role }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const navigate = useNavigate();

  const processCommand = useCallback((text) => {
    const normalized = normalizeCommand(text);
    const commands = commandMaps[role] || {};

    for (const [key, route] of Object.entries(commands)) {
      if (normalized.includes(key)) {
        toast.success(`Opening ${key}...`, { icon: '🎤' });
        // Speak response
        if (window.speechSynthesis) {
          const utterance = new SpeechSynthesisUtterance(`Opening ${key}`);
          utterance.rate = 1;
          window.speechSynthesis.speak(utterance);
        }
        navigate(route);
        return true;
      }
    }
    toast.error('Command not recognized', { icon: '🎤' });
    return false;
  }, [role, navigate]);

  const startListening = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error('Speech recognition not supported in this browser');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
      setShowFeedback(true);
      setTranscript('Listening...');
    };

    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript;
      setTranscript(text);
      if (event.results[0].isFinal) {
        processCommand(text);
        setTimeout(() => {
          setIsListening(false);
          setShowFeedback(false);
        }, 2000);
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      setShowFeedback(false);
      toast.error('Could not recognize speech');
    };

    recognition.onend = () => {
      setIsListening(false);
      setTimeout(() => setShowFeedback(false), 2000);
    };

    recognition.start();
  }, [processCommand]);

  return (
    <>
      <button
        className={`voice-btn ${isListening ? 'listening' : ''}`}
        onClick={startListening}
        title="Voice Assistant"
        id="voice-assistant-btn"
      >
        🎤
      </button>

      {showFeedback && (
        <div className="voice-feedback">
          <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '6px', fontWeight: '600' }}>
            {isListening ? '🔴 Listening...' : '✅ Processed'}
          </div>
          <div style={{ fontSize: '14px', color: '#e2e8f0' }}>"{transcript}"</div>
          <div style={{ fontSize: '11px', color: '#64748b', marginTop: '8px' }}>
            Try: "Show orders", "Add product", "Open cart"
          </div>
        </div>
      )}
    </>
  );
}
