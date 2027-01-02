import { useEffect, useState } from 'react';
import {
  getDefects,
  getEstimate,
  getModels,
  getPrices,
  type Defect,
  type Estimate,
  type Model,
  type Price,
  type User,
} from '../api';
import { loadHistory, order, rupiah, saveHistory, slug, storage } from '../lib';

const FAILED =
  'Data tidak bisa dimuat. Pastikan backend berjalan di port 3001.';

export default function Check({ user }: { user: User | null }) {
  const [models, setModels] = useState<Model[]>([]);
  const [defects, setDefects] = useState<Defect[]>([]);
  const [prices, setPrices] = useState<Price[]>([]);
  const [modelId, setModelId] = useState(0);
  const [priceId, setPriceId] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [result, setResult] = useState<Estimate | null>(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    Promise.all([getModels(), getDefects()])
      .then(([m, d]) => {
        setModels(m.sort((a, b) => order(a.name) - order(b.name)));
        setDefects(d);
      })
      .catch(() => setError(FAILED));
  }, []);

  useEffect(() => {
    setPrices([]);
    setPriceId(0);
    if (!modelId) return;
    let stale = false;
    getPrices(modelId)
      .then((rows) => {
        if (!stale) setPrices(rows);
      })
      .catch(() => setError(FAILED));
    return () => {
      stale = true;
    };
  }, [modelId]);

  useEffect(() => {
    setResult(null);
    setSaved(false);
    if (!priceId) return;
    let stale = false;
    getEstimate(priceId, selected)
      .then((data) => {
        if (stale) return;
        setResult(data);
        setError('');
      })
      .catch(() => setError(FAILED));
    return () => {
      stale = true;
    };
  }, [priceId, selected]);

  const toggle = (id: number) =>
    setSelected((list) =>
      list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
    );

  // Part khusus model ini. Item umum (tanpa "__") tetap tampil,
  // kecuali LCD dan baterai yang sudah punya harga per model.
  const model = models.find((m) => m.id === modelId);
  const own = model
    ? defects.filter((d) => d.code.startsWith(`${slug(model.name)}__`))
    : [];
  const shown = defects.filter(
    (d) =>
      own.includes(d) ||
      (!d.code.includes('__') &&
        !(own.length > 0 && ['LCD_SHADOW', 'BH_LOW'].includes(d.code))),
  );

  const save = () => {
    const price = prices.find((p) => p.id === priceId);
    if (!user || !result || !model || !price) return;
    saveHistory(user.email, [
      {
        date: new Date().toLocaleString('id-ID'),
        unit: `${model.name} ${storage(price.storageGb)} ${price.variant}`,
        defects: shown
          .filter((d) => selected.includes(d.id))
          .map((d) => d.label),
        price: result.estimatedPrice,
      },
      ...loadHistory(user.email),
    ]);
    setSaved(true);
  };

  return (
    <div className="narrow">
      <h1>Cek harga</h1>

      {error && <p className="error">{error}</p>}

      <section>
        <h2>1. Pilih iPhone</h2>
        <label>
          Model
          <select
            value={modelId}
            onChange={(e) => {
              setModelId(Number(e.target.value));
              setSelected([]);
            }}
          >
            <option value={0}>Pilih model</option>
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        {model?.image && (
          <img className="photo" src={model.image} alt={model.name} />
        )}
        <label>
          Storage dan varian
          <select
            value={priceId}
            disabled={prices.length === 0}
            onChange={(e) => setPriceId(Number(e.target.value))}
          >
            <option value={0}>
              {modelId && prices.length === 0
                ? 'Belum ada data harga'
                : 'Pilih storage'}
            </option>
            {prices.map((p) => (
              <option key={p.id} value={p.id}>
                {storage(p.storageGb)} - {p.variant}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section>
        <h2>2. Centang kerusakan</h2>
        {!model && <p>Pilih model dulu.</p>}
        {model &&
          shown.map((d) => (
            <label key={d.id} className="check">
              <input
                type="checkbox"
                checked={selected.includes(d.id)}
                onChange={() => toggle(d.id)}
              />
              <span>
                {d.label}
                {d.description && <small>{d.description}</small>}
              </span>
              <b>- {rupiah(d.deduction)}</b>
            </label>
          ))}
      </section>

      <p>
        Angka hanya perkiraan. Harga pasar tergantung toko dan kondisi unit.
      </p>

      <section className="result" aria-live="polite">
        <h2>Estimasi harga</h2>
        {result ? (
          <>
            <strong>{rupiah(result.estimatedPrice)}</strong>
            <p>
              Harga dasar {rupiah(result.basePrice)}, potongan{' '}
              {rupiah(result.totalDeduction)}
            </p>
            {user ? (
              <button className="light" onClick={save} disabled={saved}>
                {saved ? 'Tersimpan' : 'Simpan ke riwayat'}
              </button>
            ) : (
              <p>
                <a href="#/masuk">Masuk</a> untuk menyimpan riwayat.
              </p>
            )}
          </>
        ) : (
          <p>Pilih model dan storage untuk melihat harga.</p>
        )}
      </section>
    </div>
  );
}
