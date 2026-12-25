import { useEffect, useState, type FormEvent } from 'react';
import {
  addModel,
  addPrice,
  editPrice,
  getPrices,
  removePrice,
  type Model,
  type Price,
} from '../api';
import { rupiah, storage } from '../lib';

export default function Admin({
  models,
  reload,
}: {
  models: Model[];
  reload: () => void;
}) {
  const [modelId, setModelId] = useState(0);
  const [prices, setPrices] = useState<Price[]>([]);
  const [message, setMessage] = useState('');

  const refresh = async (id: number) =>
    setPrices(id ? await getPrices(id) : []);

  useEffect(() => {
    refresh(modelId).catch((e: Error) => setMessage(e.message));
  }, [modelId]);

  const run = async (action: () => Promise<unknown>) => {
    try {
      await action();
      await refresh(modelId);
      setMessage('Berhasil disimpan');
    } catch (e) {
      setMessage((e as Error).message);
    }
  };

  const submit = (send: (data: FormData) => Promise<unknown>) => {
    return (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const form = event.currentTarget;
      run(async () => {
        await send(new FormData(form));
        form.reset();
      });
    };
  };

  return (
    <div className="narrow">
      <h1>Kelola data</h1>
      {message && <p className="notice">{message}</p>}

      <form
        className="card"
        onSubmit={submit(async (f) => {
          await addModel(String(f.get('name')), String(f.get('series')));
          reload();
        })}
      >
        <h2>Tambah model</h2>
        <input name="name" placeholder="Nama model" required />
        <input name="series" placeholder="Seri" required />
        <button>Tambah model</button>
      </form>

      <section>
        <h2>Harga</h2>
        <select
          value={modelId}
          onChange={(e) => setModelId(Number(e.target.value))}
        >
          <option value={0}>Pilih model</option>
          {models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
        <table>
          <tbody>
            {prices.map((p) => (
              <tr key={p.id}>
                <td>
                  {storage(p.storageGb)} {p.variant}
                </td>
                <td>{rupiah(p.price)}</td>
                <td>
                  <button
                    onClick={() => {
                      const next = window.prompt('Harga baru', `${p.price}`);
                      if (next) run(() => editPrice(p.id, Number(next)));
                    }}
                  >
                    Ubah
                  </button>{' '}
                  <button
                    className="danger"
                    onClick={() => {
                      if (window.confirm('Hapus harga ini?')) {
                        run(() => removePrice(p.id));
                      }
                    }}
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {modelId > 0 && (
          <form
            onSubmit={submit((f) =>
              addPrice(
                modelId,
                Number(f.get('storage')),
                String(f.get('variant')),
                Number(f.get('price')),
              ),
            )}
          >
            <input name="storage" type="number" placeholder="GB" required />
            <input name="variant" placeholder="Varian" required />
            <input name="price" type="number" placeholder="Harga" required />
            <button>Tambah harga</button>
          </form>
        )}
      </section>
    </div>
  );
}
