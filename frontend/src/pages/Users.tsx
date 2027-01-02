import { useEffect, useState, type FormEvent } from 'react';
import {
  addAccount,
  editAccount,
  getAccounts,
  removeAccount,
  type Account,
} from '../api';

const filters = [
  ['all', 'Semua Pengguna'],
  ['admin', 'Admin'],
  ['user', 'User'],
] as const;

const date = (value: string) =>
  new Date(value).toLocaleDateString('id-ID', { dateStyle: 'medium' });

export default function Users() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [filter, setFilter] = useState<'all' | 'admin' | 'user'>('all');
  const [query, setQuery] = useState('');
  const [form, setForm] = useState<Account | 'new' | null>(null);
  const [message, setMessage] = useState('');

  const load = () =>
    getAccounts()
      .then(setAccounts)
      .catch((e: Error) => setMessage(e.message));

  useEffect(() => {
    load();
  }, []);

  const run = async (action: () => Promise<unknown>) => {
    try {
      await action();
      setForm(null);
      setMessage('Berhasil disimpan');
      await load();
    } catch (e) {
      setMessage((e as Error).message);
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name'));
    const email = String(data.get('email'));
    const password = String(data.get('password'));
    if (form === 'new') {
      const role = data.get('role') === 'admin' ? 'admin' : 'user';
      run(() => addAccount({ name, email, password, role }));
    } else if (form) {
      run(() =>
        editAccount(form, { name, email, ...(password && { password }) }),
      );
    }
  };

  const count = (role: string) =>
    accounts.filter((a) => a.role === role).length;
  const text = query.toLowerCase();
  const shown = accounts.filter(
    (a) =>
      (filter === 'all' || a.role === filter) &&
      (a.name.toLowerCase().includes(text) || a.email.includes(text)),
  );
  const editing = form && form !== 'new' ? form : null;

  return (
    <>
      <div className="head">
        <div>
          <h1>Manajemen Pengguna</h1>
          <p>Kelola akun admin dan pengguna iGoCheck.</p>
        </div>
        <button onClick={() => setForm('new')}>Tambah Pengguna Baru</button>
      </div>
      {message && <p className="notice">{message}</p>}

      <div className="grid">
        <article>
          <h3>Total pengguna</h3>
          <p className="total">{accounts.length}</p>
        </article>
        <article>
          <h3>Admin</h3>
          <p className="total">{count('admin')}</p>
        </article>
        <article>
          <h3>User</h3>
          <p className="total">{count('user')}</p>
        </article>
      </div>

      {form && (
        <form
          key={editing ? `${editing.role}-${editing.id}` : 'new'}
          className="card"
          onSubmit={submit}
        >
          <h2>{editing ? 'Ubah pengguna' : 'Pengguna baru'}</h2>
          <input
            name="name"
            placeholder="Nama"
            defaultValue={editing?.name}
            required
          />
          <input
            name="email"
            type="email"
            placeholder="Email"
            defaultValue={editing?.email}
            required
          />
          <input
            name="password"
            type="password"
            minLength={6}
            autoComplete="new-password"
            placeholder={
              editing ? 'Password baru (boleh kosong)' : 'Password'
            }
            required={!editing}
          />
          {!editing && (
            <select name="role" defaultValue="user">
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          )}
          <button>Simpan</button>{' '}
          <button type="button" className="light" onClick={() => setForm(null)}>
            Batal
          </button>
        </form>
      )}

      <input
        placeholder="Cari nama atau email"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="tabs">
        {filters.map(([value, label]) => (
          <button
            key={value}
            className={filter === value ? '' : 'light'}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      <section className="scroll">
        <table>
          <thead>
            <tr>
              <th>Nama</th>
              <th>Email</th>
              <th>Peran</th>
              <th>Terdaftar</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((a) => (
              <tr key={`${a.role}-${a.id}`}>
                <td>{a.name}</td>
                <td>{a.email}</td>
                <td>
                  <span className={`role ${a.role}`}>
                    {a.role === 'admin' ? 'Admin' : 'User'}
                  </span>
                </td>
                <td>{date(a.createdAt)}</td>
                <td className="actions">
                  <button onClick={() => setForm(a)}>Ubah</button>{' '}
                  <button
                    className="danger"
                    onClick={() => {
                      if (window.confirm(`Hapus akun ${a.name}?`)) {
                        run(() => removeAccount(a));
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
        {shown.length === 0 && <p>Tidak ada pengguna.</p>}
      </section>
    </>
  );
}
