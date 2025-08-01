'use client';

import { LoadingComponent } from '@/components';
import React, { useEffect, useState } from 'react';

interface LiveScore {
  nik: string;
  nama: string;
  asal_sekolah: string;
  score: number;
}

export default function LiveScorePage() {
  const [data, setData] = useState<LiveScore[]>([]);
  const [loading, setLoading] = useState<boolean>(true)

  const fetchData = async () => {
    try {
      const res = await fetch('/api/live-score/list');
      const scores = await res.json();
      setData(scores); // langsung pakai urutan dari backend
    } catch (err) {
      console.error('Gagal ambil data:', err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      fetchData();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const maskNik = (nik: string) => {
    return nik.slice(0, 6) + '********';
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      setLoading(false)
    }, 500)
  }, [])

  if (loading) return <LoadingComponent />;
  
  return (
    <div className="live-score-container">
      <style jsx>{`
        @keyframes gradient {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }

        .live-score-container {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          animation: gradient 20s ease infinite;
          background: linear-gradient(-45deg, #871c69ff, #335ea9ff, #b958a3ff, #3963a8ff);
          background-size: 400% 400%;
          color: #fff;
          padding: 40px 16px;
          font-family: 'Segoe UI', sans-serif;
        }

        h1 {
          font-size: 2.5rem;
          margin-bottom: 1rem;
          animation: bounce 2s infinite;
        }

        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        .score-list {
          width: 100%;
          max-width: 500px;
          background: rgba(255, 255, 255, 0.15);
          border-radius: 16px;
          padding: 20px;
          backdrop-filter: blur(10px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
        }

        .score-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 20px;
          margin-bottom: 12px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 12px;
          font-size: 1.2rem;
          font-weight: 500;
          animation: fadeIn 0.4s ease;
        }

        .score-item:hover {
          background: rgba(255, 255, 255, 0.3);
          transform: scale(1.02);
          transition: all 0.3s ease;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .emoji {
          animation: float 2s ease-in-out infinite alternate;
        }

        @keyframes float {
          from { transform: translateY(0px); }
          to { transform: translateY(-6px); }
        }

        .rank-number {
          font-weight: bold;
          font-size: 1.1rem;
          margin-right: 12px;
          color: #ffeaa7;
        }
      `}</style>

      <h1>📊 Live Score 🏁</h1>
      <div className="score-list">
        {data.map((item, index) => (
          <div className="score-item" key={item.nik}>
            <div>
              <span className="rank-number">#{index + 1}</span>
              🎓 {maskNik(item.nik)}
            </div>
            <div className="emoji"> {item.score}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
