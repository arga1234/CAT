'use client';

import React, { useState, useEffect } from 'react';
import { LoadingComponent } from '../../components';

interface ParentContent {
  [key: number]: {
    type: 'text' | 'image';
    content: string;
  };
}

interface Soal {
  id: number;
  jenis: string;
  parentId?: number;
  pertanyaan: string;
  gambar?: string;
  jawaban: string[];
}

const parentContent: ParentContent = {
  1: {
    type: 'text',
    content: '📖 Bacalah teks berikut ini dengan saksama sebelum menjawab pertanyaan di bawah ini!'
  },
  2: {
    type: 'image',
    content: '/images/parent-info.jpg'
  }
};

const soalList: Soal[] = [
  {
    id: 1,
    jenis: 'Bahasa Indonesia 📘',
    parentId: 1,
    pertanyaan: 'Apa sinonim dari "pandai"? 🤔',
    gambar: '',
    jawaban: [
      'https://via.placeholder.com/150x80?text=Bodoh',
      'https://via.placeholder.com/150x80?text=Pintar',
      'https://via.placeholder.com/150x80?text=Malas',
      'https://via.placeholder.com/150x80?text=Lemah'
    ]
  },
  {
    id: 2,
    jenis: 'Bahasa Indonesia 📘',
    parentId: 2,
    pertanyaan: 'Perhatikan gambar berikut 📷',
    gambar: '/images/contoh.jpg',
    jawaban: ['Awan ☁️', 'Gunung ⛰️', 'Laut 🌊', 'Rumah 🏠']
  }
];

export default function SoalUjianPage(): JSX.Element {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [jawabanUser, setJawabanUser] = useState<Record<number, number | null> | null>(null);
  const [cheatCount, setCheatCount] = useState<number>(0);
  const [tabPindah, setTabPindah] = useState<boolean>(false);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  
  useEffect(() => {
    const savedJawaban = localStorage.getItem('jawabanUser');
    const savedCheat = localStorage.getItem('cheatCount');
    if (savedJawaban) {
      setJawabanUser(JSON.parse(savedJawaban));
    } else {
      setJawabanUser({});
    }
    if (savedCheat) setCheatCount(Number(savedCheat));
    setTimeout(() => setLoading(false), 300);
  }, []);

  useEffect(() => {
    if (jawabanUser !== null) {
      localStorage.setItem('jawabanUser', JSON.stringify(jawabanUser));
    }
  }, [jawabanUser]);

  useEffect(() => {
    localStorage.setItem('cheatCount', String(cheatCount));
  }, [cheatCount]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabPindah(true);
        setCheatCount((prev) => prev + 1);
      }
    };
    const handleWindowBlur = () => {
      setTabPindah(true);
      setCheatCount((prev) => prev + 1);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, []);

  const handleJawaban = (indexJawaban: number) => {
    if (jawabanUser !== null) {
      setJawabanUser((prev) => ({ ...prev!, [soalList[currentIndex].id]: indexJawaban }));
    }
  };

  const goToSoal = (index: number) => {
    setCurrentIndex(index);
  };

  const handleSubmit = () => {
    setShowModal(true);
  };

  const confirmSubmit = () => {
    console.log('Jawaban dikirim:', jawabanUser);
    console.log('Jumlah pelanggaran:', cheatCount);
    alert('Jawaban berhasil dikirim!');
    setShowModal(false);
    // Kirim data ke API: { jawabanUser, cheatCount }
  };

  if (loading || jawabanUser === null) return <LoadingComponent />;

  const currentSoal = soalList[currentIndex];
  const currentParent = currentSoal.parentId ? parentContent[currentSoal.parentId] : null;
  const isJawabanGambar = (j: string) => j.startsWith('http');

  return (
        <div className="soal-page">
            <style jsx>{`
        @keyframes gradientMove {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        .soal-page {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background: linear-gradient(-45deg, #ff9a9e, #fad0c4, #a18cd1, #fbc2eb);
          background-size: 400% 400%;
          animation: gradientMove 20s ease infinite;
          color: #222;
        }

        header, footer {
          position: sticky;
          z-index: 100;
          background-color: rgba(255,255,255,0.9);
          backdrop-filter: blur(4px);
        }

        header {
          top: 0;
          border-bottom: 1px solid #ccc;
          padding: 12px 16px;
        }

        footer {
          bottom: 0;
          border-top: 1px solid #ccc;
          padding: 8px;
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.5);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
        }

        .modal-content {
          background: #fff;
          border-radius: 12px;
          padding: 24px;
          text-align: center;
          max-width: 320px;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
        }
      `}</style>

      <header>
        <h1 style={{ fontSize: '18px', color: '#111' }}>📝 Jenis Soal: {currentSoal.jenis}</h1>
      </header>

      <main style={{ flex: 1, padding: '16px' }}>
        {currentParent && (
          <div style={{ marginBottom: '16px' }}>
            {currentParent.type === 'text' ? (
              <div style={{ background: '#fff5cc', padding: '12px', borderRadius: '8px', color: '#333' }}>
                {currentParent.content}
              </div>
            ) : (
              <div style={{ textAlign: 'center' }}>
                <img src={currentParent.content} alt="Parent Gambar" style={{ maxWidth: '100%', borderRadius: '8px' }} />
              </div>
            )}
          </div>
        )}

        <div style={{ fontSize: '17px', marginBottom: '16px', color: '#222' }}>
          {currentIndex + 1}. {currentSoal.pertanyaan}
        </div>

        {currentSoal.gambar && (
          <div style={{ width: '100%', maxWidth: '320px', margin: '0 auto 16px' }}>
            <img src={currentSoal.gambar} alt="Soal Gambar" style={{ width: '100%', height: 'auto', borderRadius: '8px' }} />
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {currentSoal.jawaban.map((jawaban, i) => (
            <button
              key={i}
              onClick={() => handleJawaban(i)}
              style={{ textAlign: 'left', padding: '10px', border: '2px solid', borderRadius: '12px', backgroundColor: jawabanUser[currentSoal.id] === i ? '#ffeaa7' : '#ffffffcc', borderColor: jawabanUser[currentSoal.id] === i ? '#e17055' : '#ccc', cursor: 'pointer', transition: '0.3s ease all', color: '#111' }}
            >
              <span style={{ fontSize: '16px' }}>{String.fromCharCode(65 + i)}. </span>
              {isJawabanGambar(jawaban) ? (
                <img src={jawaban} alt={`Jawaban ${i}`} style={{ maxHeight: '80px', objectFit: 'contain' }} />
              ) : (
                <span style={{ fontSize: '16px' }}>{jawaban}</span>
              )}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
          <button onClick={() => goToSoal(currentIndex - 1)} disabled={currentIndex === 0} style={{ padding: '10px 16px', backgroundColor: '#ffeaa7', border: '1px solid #e17055', borderRadius: '8px', cursor: 'pointer', color: '#111' }}>⬅️ Sebelumnya</button>
          <button onClick={() => goToSoal(currentIndex + 1)} disabled={currentIndex === soalList.length - 1} style={{ padding: '10px 16px', backgroundColor: '#81ecec', border: '1px solid #00cec9', borderRadius: '8px', cursor: 'pointer', color: '#111' }}>Berikutnya ➡️</button>
        </div>

        <div style={{ marginTop: '32px', textAlign: 'center' }}>
          <button onClick={handleSubmit} style={{ padding: '12px 24px', backgroundColor: '#55efc4', border: '2px solid #00b894', borderRadius: '999px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold', color: '#2d3436' }}>✅ Selesai Ujian</button>
        </div>
      </main>

      <footer>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px' }}>
          {soalList.map((soal, index) => {
            const answered = jawabanUser[soal.id] !== null && jawabanUser[soal.id] !== undefined;
            return (
              <button
                key={soal.id}
                onClick={() => goToSoal(index)}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '18px',
                  border: '2px solid',
                  borderColor: currentIndex === index ? '#6c5ce7' : '#ccc',
                  backgroundColor: answered ? '#00b894' : currentIndex === index ? '#a29bfe' : '#dfe6e9',
                  color: '#fff',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                {index + 1}
              </button>
            );
          })}
        </div>
      </footer>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <p style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>Selesai mengerjakan semua soal?</p>
            <button onClick={confirmSubmit} style={{ marginRight: '12px', padding: '10px 20px', backgroundColor: '#00cec9', border: 'none', color: '#fff', borderRadius: '8px', cursor: 'pointer' }}>✅ Ya, Kirim</button>
            <button onClick={() => setShowModal(false)} style={{ padding: '10px 20px', backgroundColor: '#dfe6e9', border: 'none', color: '#2d3436', borderRadius: '8px', cursor: 'pointer' }}>❌ Batal</button>
          </div>
        </div>
      )}

      {tabPindah && (
        <div className="modal-overlay">
          <div className="modal-content">
            <p style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px', color: 'red' }}>
              🚫 Anda telah berpindah tab!<br />Silakan tetap fokus pada halaman ujian.
            </p>
            <button
              onClick={() => setTabPindah(false)}
              style={{
                padding: '10px 20px',
                backgroundColor: '#fab1a0',
                border: 'none',
                color: '#2d3436',
                borderRadius: '8px',
                cursor: 'pointer'
              }}
            >
              Saya Mengerti
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
