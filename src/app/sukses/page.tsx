'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { LoadingComponent } from '../../components';

export default function UjianSuksesPage(): JSX.Element {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState<boolean>(true);
  const [score, setScore] = useState<number | null>(null);

  useEffect(() => {
    const param = searchParams.get('score');
    setScore(param ? parseInt(param, 10) : null);
    setLoading(false);
  }, [searchParams]);

  if (loading) return <LoadingComponent />;

  return (
    <div className="sukses-page">
      <style jsx>{`
        @keyframes gradientMove {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        .sukses-page {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          background: linear-gradient(-45deg, #c475e9ff, #eba0faff, #a43d9aff, #a73c5cff);
          background-size: 400% 400%;
          animation: gradientMove 15s ease infinite;
          color: #2d3436;
          text-align: center;
          padding: 40px 20px;
        }

        .banner {
          font-size: 48px;
          margin-bottom: 16px;
          text-shadow: 2px 2px #fff;
        }

        .confetti {
          position: absolute;
          font-size: 32px;
          opacity: 0.7;
          animation: floatUp 4s infinite ease-in-out;
        }
        @keyframes floatUp {
          0% { transform: translateY(0); opacity: 1; }
          50% { transform: translateY(-30px) rotate(15deg); opacity: 0.5; }
          100% { transform: translateY(0); opacity: 1; }
        }

        .score-card {
          background: rgba(255,255,255,0.95);
          padding: 40px;
          border-radius: 20px;
          box-shadow: 0 12px 36px rgba(0,0,0,0.2);
          margin-bottom: 40px;
          width: 100%;
          max-width: 450px;
        }

        .score-number {
          font-size: 72px;
          font-weight: bold;
          margin: 0;
          color: #e17055;
        }

        .score-label {
          font-size: 20px;
          margin-top: 8px;
          color: #2d3436;
        }

        .footer-text {
          font-size: 16px;
          color: #636e72;
          margin-top: 20px;
        }
      `}</style>

      {/* Confetti emojis scattered */}
      <div className="confetti" style={{ left: '10%', top: '20%' }}>🎉</div>
      <div className="confetti" style={{ right: '15%', top: '30%' }}>🥳</div>
      <div className="confetti" style={{ left: '20%', bottom: '25%' }}>🎊</div>
      <div className="confetti" style={{ right: '10%', bottom: '20%' }}>✨</div>

      <div className="banner">🌟 YOU DID IT! 🌟</div>

      <div className="score-card">
        <p className="score-label">Score</p>
        <p className="score-number">{score !== null ? score : '—'}</p>
      </div>

      <p className="footer-text">Terima kasih telah mengikuti ujian.<br/>Lihat ringkasan hasil di dashboard.</p>
    </div>
  );
}
