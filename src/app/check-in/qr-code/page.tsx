'use client';

import { useEffect, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { useRouter } from 'next/navigation';
import { LoadingComponent } from '@/components';
export default function QRCodePage() {

  const [payload, setPayload] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter()

  useEffect(() => {
    const userStr = localStorage.getItem('user-checkin');
    if (userStr) {
      setUser(JSON.parse(userStr));
    }
  }, []);

  useEffect(() => {
    if(user) {
        const qrPayload = {
        no_peserta: user.no_peserta,
        id_acara: user.id_acara,
        generatedAt: new Date().toISOString(),
      };
      setPayload(JSON.stringify(qrPayload));
    }
  }, [user])

  async function confirmCheckIn() {
    try {
        const res = await fetch('/api/checkin/konfirmasi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          no_peserta: user.no_peserta,
          id_acara: user.id_acara,
        }),
      });

      if (!res.ok) throw new Error('Konfirmasi check In gagal');
      const result = await res.json();
      router.push(`/login?nik=${user.no_peserta}`);
    } catch (error) {
      alert((error as Error).message)
    }
  }

  useEffect(() => {
    const timeOut = setTimeout(() => {
      setLoading(false)
    }, 500)
  }, [])

  if(loading) return <LoadingComponent />

  return (
    <div className="container">
      <h1 className="title">📱✨ QR Code Absensi ✨📱</h1>

      {user && payload && (
        <div className="qr-container">
          <QRCodeCanvas value={payload} size={220} />
          <p className="instruction">🎉 Tunjukkan QR ini ke petugas untuk discan</p>
          <button onClick={confirmCheckIn} style={{ cursor: 'pointer', margin: '15px 0px', padding: '15px', borderRadius: '10px', border: 'none', background: 'dodgerblue', color: 'white'}}>Saya sudah di-scan petugas</button>
        </div>
      )}

      <style jsx>{`
        .container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          padding: 20px;
          text-align: center;
          background: linear-gradient(45deg, #ff6ec4, #7873f5, #4ade80, #facc15);
          background-size: 400% 400%;
          animation: gradientMove 15s ease infinite;
          color: #fff;
        }
        @keyframes gradientMove {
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
        .title {
          font-size: 2.5rem;
          margin-bottom: 1rem;
          animation: titlePulse 2s ease-in-out infinite;
        }
        @keyframes titlePulse {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.1);
          }
        }
        .form {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-bottom: 1.5rem;
          width: 100%;
          max-width: 400px;
          text-align: left;
        }
        .form input {
          padding: 10px;
          border-radius: 8px;
          border: none;
          font-size: 1rem;
        }
        .btn {
          background: #ffdd57;
          color: #333;
          border: none;
          padding: 12px 24px;
          font-size: 1.1rem;
          font-weight: bold;
          border-radius: 9999px;
          cursor: pointer;
          transition: background 0.3s ease, transform 0.3s ease;
        }
        .btn:hover {
          background: #ffe88f;
          transform: scale(1.05);
        }
        .qr-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          background: rgba(255, 255, 255, 0.2);
          padding: 20px;
          border-radius: 20px;
          animation: popIn 0.5s ease-out;
        }
        @keyframes popIn {
          from {
            transform: scale(0);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
        .instruction {
          margin-top: 10px;
          font-size: 1rem;
        }
        .error {
          color: #ffdddd;
          background: rgba(255, 0, 0, 0.3);
          padding: 8px;
          border-radius: 8px;
        }
      `}</style>
    </div>
  );
}
