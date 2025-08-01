'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { LoadingComponent } from '../../components';
import { decryptResponse } from '@/utils';

interface Soal {
  id: number;
  jenis: string;
  parentId?: number;
  pertanyaan: string;
  gambar?: string;
  jawaban: string;
  jawabanBenar: string;
}

interface ParentContent {
    type: 'text' | 'image';
    content: string;
    id: string
}

export default function PersiapanUjianPage(): JSX.Element {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(true);
  const [prepData, setPrepData] = useState<any>(null);
  
  function shuffleArray(array: Soal[]) {
    const result = [...array]; // clone array agar tidak mengubah array asli
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  useEffect(() => {
    async function loadData() {
      const mode = searchParams.get('mode');
      const localUser: {kelasTujuan: string; nama: string; ujian_id: string} = JSON.parse(localStorage.getItem('user') || '{}');

      if (mode === 'trial') {
        const dummyData = {
          nama: localUser.nama,
          kelas: localUser.kelasTujuan,
          soal: [
            { mapel: 'Pendidikan Pancasila', jumlah: 10, emoji: '🎖️' },
            { mapel: 'Bahasa Indonesia', jumlah: 15, emoji: '📗' },
            { mapel: 'Matematika', jumlah: 12, emoji: '➗' },
            { mapel: 'IPAS', jumlah: 8, emoji: '🔬' }
          ],
          waktu: 90
        };
        setPrepData(dummyData);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        const [soalRes, parentContentRes] = await Promise.all([
          fetch(`/api/soal?ujianId=${localUser.ujian_id}`),
          fetch(`/api/soal/parent-content?ujianId=${localUser.ujian_id}`)
        ]);
        const res = await soalRes.json()
        const decryptedSoal = decryptResponse(res);
        // Kelompokkan soal per jenis dan urutkan sesuai urutan yang diinginkan
        const soalRaw = (await decryptedSoal as Soal[]).map((item) => ({
          ...item,
          jawaban: item.jawaban.split('|')
        }));

        const order = [
          'Pendidikan Pancasila',
          'Bahasa Indonesia',
          'Matematika',
          'IPAS'
        ];

        // Kelompokkan soal per jenis
        const soalByJenis: { [jenis: string]: Soal[] } = {};
        soalRaw.forEach((item) => {
          if (!soalByJenis[item.jenis]) soalByJenis[item.jenis] = [];
          soalByJenis[item.jenis].push(item as unknown as Soal);
        });

        Object.keys(soalByJenis).forEach(el => {
          soalByJenis[el] = shuffleArray(soalByJenis[el])
        })

        // Gabungkan soal sesuai urutan jenis yang diinginkan
        const soalList: Soal[] = order
          .filter((jenis) => soalByJenis[jenis])
          .flatMap((jenis) => soalByJenis[jenis]);
        const parentContent: ParentContent[] = await parentContentRes.json();
        localStorage.setItem('soalList', JSON.stringify(soalList));
        localStorage.setItem('parentContent', JSON.stringify(parentContent));

        const soalGrouped: { [jenis: string]: number } = {};
        soalList.forEach((s) => {
          soalGrouped[s.jenis] = (soalGrouped[s.jenis] || 0) + 1;
        });


        const soalArray = order.filter((mapel) => soalGrouped[mapel] !== undefined) // hanya yang ada di data
        .map((mapel) => {
          const jumlah = soalGrouped[mapel];
          const emoji =
            mapel === 'Pendidikan Pancasila' ? '🎖️' :
            mapel === 'Bahasa Indonesia'      ? '📗' :
            mapel === 'Matematika'            ? '➗' :
            mapel === 'IPAS'                  ? '🔬' :
            '📘';

          return { mapel, jumlah, emoji };
        });

        const user = JSON.parse(localStorage.getItem('user') || '{}');

        setPrepData({
          nama: localUser?.nama || 'Peserta',
          kelas: localUser?.kelasTujuan || 'Tidak diketahui',
          soal: soalArray,
          waktu: 90
        });
      } catch (err) {
        console.error('❌ Gagal fetch data:', err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [searchParams]);

  if (loading || !prepData) return <LoadingComponent />;

  const { nama, kelas, soal, waktu } = prepData;

  return (
    <div className="prep-page">
      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap');
        .prep-page {
          font-family: 'Poppins', sans-serif;
          min-height: 100vh;
          background: linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%);
          padding: 0;
          margin: 0;
          overflow-x: hidden;
        }
        .hero {
          position: relative;
          text-align: center;
          color: #2d3436;
          padding: 80px 20px;
        }
        .hero::before {
          content: '';
          position: absolute;
          top: 0; left: 0;
          width: 100%; height: 100%;
          background: url('/images/wave-top.svg') repeat-x bottom;
          background-size: cover;
        }
        .hero h1 {
          position: relative;
          font-size: 36px;
          font-weight: 700;
          margin: 0;
        }
        .hero p {
          position: relative;
          font-size: 20px;
          margin: 8px 0;
        }
        .container {
          max-width: 800px;
          margin: -40px auto 40px;
          padding: 0 20px;
          text-align: center;
        }
        .card-info {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
          margin-bottom: 32px;
        }
        .card-info .info-box {
          flex: 1 1 200px;
          background: #fff;
          border-radius: 16px;
          padding: 20px;
          text-align: center;
          box-shadow: 0 6px 20px rgba(0,0,0,0.1);
        }
        .info-box h3 {
          font-size: 16px;
          font-weight: 600;
          color: #555;
          margin-bottom: 8px;
        }
        .info-box p {
          font-size: 24px;
          font-weight: 700;
          color: #333;
          margin: 0;
        }
        .subjects {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
          gap: 20px;
          margin-bottom: 40px;
        }
        .subject-card {
          background: #fff;
          border-radius: 16px;
          padding: 24px 16px;
          text-align: center;
          box-shadow: 0 4px 16px rgba(0,0,0,0.08);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .subject-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.15);
        }
        .subject-card .emoji {
          font-size: 40px;
          margin-bottom: 12px;
        }
        .subject-card h4 {
          font-size: 18px;
          font-weight: 600;
          margin: 8px 0;
          color: #2d3436;
        }
        .subject-card p {
          font-size: 16px;
          color: #666;
          margin: 0;
        }
        .start-btn {
          display: inline-block;
          margin: 0 auto;
          padding: 14px 32px;
          background: #6c5ce7;
          color: #fff;
          border: none;
          border-radius: 30px;
          font-size: 18px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 6px 20px rgba(0,0,0,0.2);
          transition: background 0.3s, transform 0.2s;
        }
        .start-btn:hover {
          background: #5a4bd1;
          transform: scale(1.03);
        }
        @media (max-width: 600px) {
          .hero h1 { font-size: 28px; }
          .hero p { font-size: 16px; }
          .info-box p { font-size: 20px; }
          .subject-card { padding: 20px 12px; }
          .subject-card h4 { font-size: 16px; }
          .start-btn { padding: 12px 28px; font-size: 16px; }
        }
      `}</style>

      <section className="hero">
        <h1>✨ Halo, {nama}! ✨</h1>
        <p>Siap untuk ujian mutasi kelas {kelas} ? 🚀</p>
      </section>

      <div className="container">
        <div className="card-info">
          <div className="info-box">
            <h3>⌛ Waktu</h3>
            <p>{waktu} Menit</p>
          </div>
          <div className="info-box">
            <h3>📝 Bentuk Soal</h3>
            <p>Pilihan Ganda</p>
          </div>
          <div className="info-box">
            <h3>📋 Total Soal</h3>
            <p>{soal.reduce((sum: number, s: any) => sum + s.jumlah, 0)}</p>
          </div>
        </div>

        <div className="subjects">
          {soal.map((item: any, idx: number) => (
            <div key={idx} className="subject-card">
              <div className="emoji">{item.emoji}</div>
              <h4>{item.mapel}</h4>
              <p>{item.jumlah} Soal</p>
            </div>
          ))}
        </div>

        <button className="start-btn" onClick={() => router.push('/ujian-v2')}>
          🎯 MULAI UJIAN SEKARANG!
        </button>
      </div>
    </div>
  );
}