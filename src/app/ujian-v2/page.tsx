'use client';

import React, { useState, useEffect } from 'react';
import { LoadingComponent } from '../../components';
import { useRouter } from 'next/navigation';

interface ParentContent {
  type: 'text' | 'image' | 'html-string';
  content: string;
  id: string;
}


interface Soal {
  id: string;
  jenis: string;
  parentId?: number;
  pertanyaan: string;
  gambar?: string;
  jawaban: string[];
  jawabanBenar: string;
}

export default function SoalUjianPage(): JSX.Element {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [jawabanUser, setJawabanUser] = useState<Record<string, {jawab: string; indexJawab: number; jawabanBenar: string; score: number}> | null>(null);
  const [cheatCount, setCheatCount] = useState<number>(0);
  const [tabPindah, setTabPindah] = useState<boolean>(false);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [parentContentState, setParentContentState] = useState<ParentContent[]>([]);
  const [soalListState, setSoalListState] = useState<Soal[]>([]);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState<number>(90 * 60); // dalam detik
  const [totalScore, setTotalScore] = useState<number>(0);


  const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

  // Dummy data for trial mode
  const dummyParent: ParentContent[] = [
    { id: '1', type: 'text', content: '📖 Teks dummy untuk mode trial.' },
    { id: '2', type: 'image', content: '/images/dummy.jpg' }
  ];

  useEffect(() => {
  const savedScore = localStorage.getItem('totalScore');
  setTotalScore(savedScore ? Number(savedScore) : 0);
}, []);

  useEffect(() => {
    localStorage.setItem('totalScore', totalScore.toString());
  }, [totalScore]);

  const dummySoal: Soal[] = [
    {
      id: '1',
      jenis: 'Trial 📘',
      parentId: 1,
      pertanyaan: 'Soal dummy nomor 1? 🤔',
      gambar: '',
      jawaban: ['A', 'B', 'C', 'D'],
      jawabanBenar: 'a'
    }
  ];

  useEffect(() => {
    const loadData = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const isTrial = params.get('mode') === 'trial';
        const savedParent = localStorage.getItem('parentContent');
        const savedSoal = localStorage.getItem('soalList');

        if (isTrial) {
          setParentContentState(dummyParent);
          setSoalListState(dummySoal);
          localStorage.setItem('parentContent', JSON.stringify(dummyParent));
          localStorage.setItem('soalList', JSON.stringify(dummySoal));
        } else if (savedParent && savedSoal) {
          setParentContentState(JSON.parse(savedParent));
          const x = JSON.parse(savedSoal)
          setSoalListState(x);
        }

        const savedJawaban = localStorage.getItem('jawabanUser');
        const savedCheat = localStorage.getItem('cheatCount');
        setJawabanUser(savedJawaban ? JSON.parse(savedJawaban) : {});
        setCheatCount(savedCheat ? Number(savedCheat) : 0);

        // ===== TIMER INIT SECTION =====
        const savedEndTime = localStorage.getItem('examEndTime');
        let endTime: number;
        if (savedEndTime) {
          endTime = parseInt(savedEndTime);
        } else {
          endTime = Date.now() + 90 * 60 * 1000; // 90 menit
          localStorage.setItem('examEndTime', endTime.toString());
        }
        const remainingSeconds = Math.floor((endTime - Date.now()) / 1000);
        setTimeLeft(remainingSeconds > 0 ? remainingSeconds : 0);
        // ===== END TIMER INIT =====

      } catch (error) {
        console.error('Load data gagal:', error);
      } finally {
        setLoading(false);
      }
    };


    loadData();
  }, []);

  useEffect(() => {
  if (loading) return;

  const interval = setInterval(() => {
    const savedEndTime = localStorage.getItem('examEndTime');
    if (!savedEndTime) return;

    const end = parseInt(savedEndTime);
    const now = Date.now();
    const diffSeconds = Math.floor((end - now) / 1000);

    if (diffSeconds <= 0) {
      clearInterval(interval);
      setTimeLeft(0);
      confirmSubmit(); // panggil submit jika waktu habis
    } else {
      setTimeLeft(diffSeconds);
    }
  }, 1000);

  return () => clearInterval(interval);
}, [loading]);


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
        setCheatCount(prev => prev + 1);
      }
    };
    const handleWindowBlur = () => {
      setTabPindah(true);
      setCheatCount(prev => prev + 1);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, []);

  const soalList = soalListState;
  const parentContent = parentContentState;

const handleJawaban = async (indexJawaban: number) => {
  const soal = soalList[currentIndex];
  if (jawabanUser !== null && soal) {
    const indexKeHuruf = (index: number) => {
      return {0: 'a', 1: 'b', 2: 'c', 3: 'd'}[index] || '';
    };
    const jawabanDipilih = indexKeHuruf(indexJawaban);
    const point = jawabanDipilih === soal.jawabanBenar ? 5 : 0;
    const updatedJawaban = { ...jawabanUser, [soal.id]: {jawab: jawabanDipilih, jawabanBenar: soal.jawabanBenar, score: point, indexJawab: indexJawaban} };
    setJawabanUser(updatedJawaban);

    const newTotalScore = Object.keys(updatedJawaban).reduce((total, key) => total + updatedJawaban[key].score, 0);
    setTotalScore(newTotalScore); // Update score lokal

    const nik = localStorage.getItem('nik') || '';

    try {
      await fetch('/api/live-score/update-score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nik, score: newTotalScore }), // ⬅️ Kirim total baru
      });
    } catch (error) {
      console.error('Gagal update score:', error);
    }
  }
};



  const goToSoal = (index: number) => {
    if (index >= 0 && index < soalList.length) {
      setCurrentIndex(index);
    }
  };

const handleSubmit = () => setShowModal(true);

// Dijalanin kalau user klik “Ya, Kirim”
const confirmSubmit = async (e?: any) => {
  if(e) {
    e.preventDefault();
  }
  setShowModal(false);
  setSubmitting(true);

  try {
    const detailNilai: Record<string, {
      point: number;
      jawabanBenar: string;
      jawabanDiPilih: string | null;
      jenisSoal: string;
    }>
 = {};

        soalListState.forEach(soal => {
        const jawabanBenar = soal.jawabanBenar.toLowerCase();
          
        detailNilai[soal.id] = {
          point: jawabanUser && jawabanUser[soal.id]?.score || 0,
          jawabanBenar,
          jawabanDiPilih: jawabanUser && jawabanUser[soal.id]?.jawab || null,
          jenisSoal: soal.jenis,
        };
      });

    const payload = {
      detailNilai, // { "1": 5, "2": 0 }
      totalScore,  // 10
      cheatCount,
      idPeserta: localStorage.getItem('nik') || '',
    };

    const res = await fetch('/api/soal/submit-jawaban', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`Submit gagal: ${res.statusText}`);
      return
    }

    // Bersihkan localStorage
    // ['jawabanUser', 'cheatCount', 'parentContent', 'soalList', 'examEndTime', 'totalScore']
    //   .forEach(key => localStorage.removeItem(key));
    if(res.ok) {
      alert('sukses')
      router.push('/sukses?score=' + totalScore);
    }
  } catch (err) {
    console.error(err);
    alert('Terjadi kesalahan saat submit. Silakan coba lagi.');
    setSubmitting(false);
  }
};


// Render LoadingComponent selama initial load atau proses submit
if (loading || jawabanUser === null || soalListState.length === 0 || submitting) {
  return <LoadingComponent />;
}

  const currentSoal = soalList[currentIndex];
  const currentParent = currentSoal.parentId
    ? parentContent.find(p => p.id === String(currentSoal.parentId))
    : null;
  const isJawabanGambar = (j: string) => {
    return j.startsWith('http') || j.startsWith('\\image')
  };

  return (
    <div className="soal-page">
      <style jsx>{`
          @keyframes gradientMove {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }

        main {
          flex: 1 1 auto;
          padding: 16px;
          background: linear-gradient(-45deg, #ff9a9e, #fad0c4, #a18cd1, #fbc2eb);
          background-size: 400% 400%;
          animation: gradientMove 20s ease infinite;

        }

        .soal-page {
          display: flex;
          flex-direction: column;
          height: 100dvh;
          color: #222;
        }

        header {
          position: sticky;
          top: 0;
          z-index: 100;
          background-color: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(4px);
          border-bottom: 1px solid #ccc;
          padding: 12px 16px;
        }

        footer {
          position: sticky;
          bottom: 0;
          z-index: 100;
          background-color: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(4px);
          border-top: 1px solid #ccc;
          padding: 8px 15px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .button-navigation {
          min-height: 100px;
          max-height: 100px;
          overflow-y: auto;
        }

        .button-finisih {
          margin-top: 10px;
          padding: 12px 24px;
          background-color: #55efc4;
          border: 2px solid #00b894;
          cursor: pointer;
          font-size: 16px;
          border-radius: 10px;
          font-weight: bold;
          color: white;
          transition: background-color 0.3s ease, transform 0.2s ease;
          width: 100%;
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: '18px', color: '#111' }}>{currentSoal.jenis}</h1>
          <div style={{ fontSize: '16px', fontWeight: 'bold' }}>
            Waktu tersisa: {formatTime(timeLeft)}
          </div>
        </div>
      </header>

      <main style={{ flex: 1, padding: '16px' }}>
        {currentParent && (
            <div style={{ marginBottom: '16px' }}>
            {currentParent.type === 'text' ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '8px' }}>
              <span><b>Perhatikan tulisan di bawah ini :</b></span>
              <div style={{ background: '#fff5cc', padding: '12px', borderRadius: '8px', color: '#333' }}>
                {currentParent.content}
              </div>
              </div>
            ) : currentParent.type === 'image' ? (
              <div style={{ textAlign: 'center' }}>
              <img src={currentParent.content} alt="Parent Gambar" style={{ maxWidth: '100%', borderRadius: '8px' }} />
              </div>
            ) : currentParent.type === 'html-string' ? (
              <div style={{ background: '#fff5cc', padding: '12px', borderRadius: '8px', color: '#333' }}
              dangerouslySetInnerHTML={{ __html: currentParent.content }} />
            ) : null}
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
              style={{ textAlign: 'left', padding: '10px', border: '2px solid', borderRadius: '12px', backgroundColor: jawabanUser && jawabanUser[currentSoal.id]?.indexJawab === i ? '#ffeaa7' : '#ffffffcc', borderColor: jawabanUser && jawabanUser[currentSoal.id]?.indexJawab === i ? '#e17055' : '#ccc', cursor: 'pointer', transition: '0.3s ease all', color: '#111' }}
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

        {/* <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
          <button onClick={() => goToSoal(currentIndex - 1)} disabled={currentIndex === 0} style={{ padding: '10px 16px', backgroundColor: '#ffeaa7', border: '1px solid #e17055', borderRadius: '8px', cursor: 'pointer', color: '#111' }}>⬅️ Sebelumnya</button>
          <button onClick={() => goToSoal(currentIndex + 1)} disabled={currentIndex === soalList.length - 1} style={{ padding: '10px 16px', backgroundColor: '#81ecec', border: '1px solid #00cec9', borderRadius: '8px', cursor: 'pointer', color: '#111' }}>Berikutnya ➡️</button>
        </div>

        <div style={{ marginTop: '32px', textAlign: 'center' }}>
          <button onClick={handleSubmit} style={{ padding: '12px 24px', backgroundColor: '#55efc4', border: '2px solid #00b894', borderRadius: '999px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold', color: '#2d3436' }}>✅ Selesai Ujian</button>
        </div> */}
      </main>

      <footer>
        <div className='button-navigation' style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px' }}>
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
                  color: answered ? '#fff' : currentIndex === index ? 'white' : '#2d3436',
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
        <button onClick={handleSubmit} className='button-finisih'>Finish</button>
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
