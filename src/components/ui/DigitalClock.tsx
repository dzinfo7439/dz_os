import { useState, useEffect } from 'react';
import { format } from 'date-fns';

export function DigitalClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timerId = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timerId);
  }, []);

  const horaStyle = {
    fontSize: '2rem', // Fonte diminuída
    fontWeight: 'bold',
    letterSpacing: '0.1rem',
    textAlign: 'right',
    background: 'linear-gradient(90deg, #6366F1, #8B5CF6)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    textShadow: '0 0 5px rgba(139, 92, 246, 0.8)',
  };

  return (
    <div>
      <p style={horaStyle}>{format(time, 'HH:mm:ss')}</p>
      {/* A data foi removida daqui */}
    </div>
  );
}
