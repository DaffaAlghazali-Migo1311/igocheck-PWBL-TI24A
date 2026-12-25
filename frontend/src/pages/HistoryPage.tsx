import { useState } from 'react';
import type { User } from '../api';
import { loadHistory, rupiah, saveHistory } from '../lib';

export default function HistoryPage({ user }: { user: User | null }) {
  const [rows, setRows] = useState(() => (user ? loadHistory(user.email) : []));
  if (!user) {
    return (
      <p>
        <a href="#/masuk">Masuk</a> untuk melihat riwayat.
      </p>
    );
  }
  return (
    <div className="narrow">
      <h1>Riwayat cek harga</h1>
      <p>Disimpan di browser ini.</p>
      {rows.length === 0 && <p>Belum ada riwayat.</p>}
      {rows.map((r, i) => (
        <section key={i}>
          <b>{r.unit}</b>
          <p>
            {r.date}
            <br />
            {r.defects.join(', ') || 'Tanpa kerusakan'}
          </p>
          <strong>{rupiah(r.price)}</strong>
        </section>
      ))}
      {rows.length > 0 && (
        <button
          onClick={() => {
            saveHistory(user.email, []);
            setRows([]);
          }}
        >
          Hapus riwayat
        </button>
      )}
    </div>
  );
}
