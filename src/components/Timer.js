'use client';
import { useEffect, useState } from 'react';

export default function Timer({ minutes = 5, onTimeUp }) {
  const [time, setTime] = useState(minutes * 60); // convert mins to seconds

  // Reset timer whenever "minutes" prop changes
  useEffect(() => {
    setTime(minutes * 60);
  }, [minutes]);

  useEffect(() => {
    if (time <= 0) {
      if (onTimeUp) onTimeUp();
      return;
    }

    const interval = setInterval(() => {
      setTime((t) => {
        if (t <= 1) {
          clearInterval(interval);
          if (onTimeUp) onTimeUp();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [onTimeUp]);

  // Convert to mm:ss
  const m = Math.floor(time / 60);
  const s = time % 60;

  return (
    <div
      style={{
        fontWeight: 600,
        fontSize: 16,
        padding: "6px 12px",
        borderRadius: 8,
        background: time <= 30 ? "#ffe6e6" : "#e6f7ff",
        color: time <= 30 ? "#cc0000" : "#004466",
      }}
    >
      ⏳ {m}:{s.toString().padStart(2, '0')}
    </div>
  );
}
