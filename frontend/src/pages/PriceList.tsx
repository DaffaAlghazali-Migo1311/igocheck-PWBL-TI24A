import { useEffect, useState } from 'react';
import { getPrices, type Model, type Price } from '../api';
import { rupiah, storage } from '../lib';

export default function PriceList({ models }: { models: Model[] }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(0);
  const [prices, setPrices] = useState<Price[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    setPrices([]);
    if (!open) return;
    let stale = false;
    getPrices(open)
      .then((rows) => !stale && setPrices(rows))
      .catch((e: Error) => setError(e.message));
    return () => {
      stale = true;
    };
  }, [open]);

  const found = models.filter((m) =>
    m.name.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="narrow">
      <h1>Daftar harga</h1>
      <input
        placeholder="Cari model, misalnya 13 Pro"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {error && <p className="error">{error}</p>}
      {found.map((m) => (
        <section key={m.id}>
          <button
            className="row"
            onClick={() => setOpen(open === m.id ? 0 : m.id)}
          >
            <span className="name">
              {m.image ? (
                <img className="thumb" src={m.image} alt="" />
              ) : (
                <span className="thumb" />
              )}
              <b>{m.name}</b>
            </span>
            <span>{open === m.id ? 'Tutup' : 'Lihat harga'}</span>
          </button>
          {open === m.id &&
            (prices.length === 0 ? (
              <p>Belum ada data harga.</p>
            ) : (
              <table>
                <tbody>
                  {prices.map((p) => (
                    <tr key={p.id}>
                      <td>{storage(p.storageGb)}</td>
                      <td>{p.variant}</td>
                      <td>{rupiah(p.price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}
        </section>
      ))}
    </div>
  );
}
