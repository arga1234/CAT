'use client';

import { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

interface IData {
  no_peserta: string;
  id_acara: string;
  check_in_time: string;
}

const STORAGE_KEY = 'scan_qr_data';

export default function QRScannerPage() {
  const [data, setData] = useState<IData[]>([]);
  const [lastScan, setLastScan] = useState<string | null>(null);
  const lastScanRef = useRef<string | null>(null);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

function getFormattedDateTime(): string {
  const now = new Date();

  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');

  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const seconds = now.getSeconds().toString().padStart(2, '0');

  return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
}

  // Load stored data
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setData(JSON.parse(saved));
  }, []);

  // Persist data
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  // Initialize scanner once
  useEffect(() => {
    const config = { fps: 10, qrbox: 250 };
    const scanner = new Html5QrcodeScanner('qr-reader', config, false);
    scannerRef.current = scanner;

    scanner.render(
      (decodedText: string) => {
        // prevent duplicate processing
        if (decodedText === lastScanRef.current) return;
        try {
          const parsed: IData = JSON.parse(decodedText);
          console.log(parsed)
          if (parsed.no_peserta && parsed.id_acara) {
            setData((prev) => [...prev, {...parsed, check_in_time: getFormattedDateTime()}]);
            setLastScan(decodedText);
            lastScanRef.current = decodedText;
          } else {
            alert('Format QR tidak valid');
          }
        } catch {
          alert('QR bukan format JSON yang valid');
        }
      },
      (err) => {
        console.warn('Scan error:', err);
      }
    );

    return () => {
      scanner.clear().catch((err) => console.error('Clear error:', err));
    };
  }, []);

  const handleSubmit = async () => {
    try {
      const res = await fetch('/api/checkin/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data }),
      });
      if (!res.ok) throw new Error('Gagal submit');
      alert('Data berhasil dikirim!');
    } catch (err) {
      alert('Gagal kirim data');
    }
  };

  const handleClear = () => {
    setData([]);
    setLastScan(null);
    lastScanRef.current = null;
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <div className="container">
      <h1>📷 Scan QR Check-in</h1>

      <div id="qr-reader" className="qr-box" />

      <div className="list-container">
        <h2>📋 Data Tersimpan:</h2>
        {data.length === 0 ? (
          <p className="empty">Belum ada QR discan.</p>
        ) : (
          <ul>
            {data.map((item, idx) => (
              <li key={idx}>
                <span>{item.no_peserta}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="button-row">
        <button className="submit" onClick={handleSubmit}>
          🚀 Submit ke API
        </button>
        <button className="clear" onClick={handleClear}>
          🗑️ Hapus Semua
        </button>
      </div>

      <style jsx>{`
        .container {
          min-height: 100vh;
          padding: 2rem;
          background: linear-gradient(-45deg, #62bbecff, #cc45d0ff, #fad0c4, #ff9a9e);
          background-size: 400% 400%;
          animation: gradient 15s ease infinite;
          display: flex;
          flex-direction: column;
          align-items: center;
          font-family: 'Segoe UI', sans-serif;
        }

        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        h1 {
          font-size: 1.8rem;
          margin-bottom: 1rem;
          font-weight: 600;
        }

        .qr-box {
          width: 100%;
          max-width: 400px;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          background: white;
        }

        .list-container {
          width: 100%;
          color: black;
          max-width: 400px;
          margin-top: 2rem;
          background: white;
          padding: 1rem;
          border-radius: 12px;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
        }

        h2 {
          font-size: 1.2rem;
          margin-bottom: 0.5rem;
          font-weight: 500;
        }

        ul {
          list-style: none;
          padding: 0;
          margin: 0;
          max-height: 200px;
          overflow-y: auto;
        }

        li {
          padding: 6px 0;
          border-bottom: 1px solid #eee;
          font-size: 0.95rem;
          display: flex;
          justify-content: space-between;
        }

        .empty {
          font-style: italic;
          color: #666;
          font-size: 0.9rem;
        }

        .button-row {
          margin-top: 1.5rem;
          display: flex;
          gap: 1rem;
        }

        button {
          padding: 0.6rem 1.2rem;
          font-size: 0.95rem;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: background 0.2s ease;
        }

        .submit {
          background-color: #0070f3;
          color: white;
        }

        .submit:hover {
          background-color: #005ac1;
        }

        .clear {
          background-color: #e53e3e;
          color: white;
        }

        .clear:hover {
          background-color: #c53030;
        }
      `}</style>
    </div>
  );
}