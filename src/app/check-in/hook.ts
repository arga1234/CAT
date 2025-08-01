import { useRouter } from "next/navigation";
import { useState } from "react";

export function useCheckInHook() {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const fields = Array.from(formData.entries()).map(([key, value]) => ({key, value}));
    const body = fields.reduce<Record<string, unknown>>((acc, {key, value}) => {
      acc[key] = value;
      return acc;
    }, {});
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error('Check In gagal');
      const result = await res.json();
      localStorage.setItem('user-checkin', JSON.stringify(result));
      router.push(`/check-in/qr-code`);
    } catch (err) {
      console.error(err);
      setError('🚫 Username atau password tidak ditemukan. Coba lagi ya! 😢');
    } finally {
      setLoading(false);
    }
  };

  return { setLoading, loading, error, handleLogin };
}