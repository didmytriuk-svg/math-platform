'use client';

import { useEffect, useState } from 'react';

interface Snowflake {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
}

export function SnowParticles() {
  const [flakes, setFlakes] = useState<Snowflake[]>([]);

  useEffect(() => {
    const generated = Array.from({ length: 28 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      size: Math.random() * 4 + 3,
      duration: `${Math.random() * 8 + 9}s`,
      delay: `${Math.random() * 6}s`,
      opacity: Math.random() * 0.45 + 0.2,
    }));
    setFlakes(generated);
  }, []);

  if (flakes.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <style jsx>{`
        @keyframes volya-snowfall {
          0% {
            transform: translateY(-10vh) translateX(0px);
          }
          50% {
            transform: translateY(50vh) translateX(14px);
          }
          100% {
            transform: translateY(110vh) translateX(-10px);
          }
        }
      `}</style>
      {flakes.map((f) => (
        <span
          key={f.id}
          className="absolute -top-4 rounded-full bg-[#93C5FD]"
          style={{
            left: f.left,
            width: `${f.size}px`,
            height: `${f.size}px`,
            opacity: f.opacity,
            animation: `volya-snowfall ${f.duration} linear ${f.delay} infinite`,
          }}
        />
      ))}
    </div>
  );
}