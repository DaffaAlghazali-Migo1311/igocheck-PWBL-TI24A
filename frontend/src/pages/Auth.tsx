import { useState, type FormEvent } from 'react';
import { login, register, type Session } from '../api';

export default function Auth({
  mode,
  onDone,
}: {
  mode: 'masuk' | 'daftar';
  onDone: (session: Session) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isNew = mode === 'daftar';

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      onDone(
        isNew
          ? await register(name, email, password)
          : await login(email, password),
      );
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <form className="card" onSubmit={submit}>
      <h1>{isNew ? 'Daftar akun' : 'Masuk'}</h1>
      {error && <p className="error">{error}</p>}
      {isNew && (
        <label>
          Nama
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
      )}
      <label>
        Email
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label>
        Password
        <input
          type="password"
          required
          minLength={isNew ? 6 : undefined}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      <button disabled={busy}>{isNew ? 'Daftar' : 'Masuk'}</button>
      <p>
        {isNew ? 'Sudah punya akun? ' : 'Belum punya akun? '}
        <a href={isNew ? '#/masuk' : '#/daftar'}>
          {isNew ? 'Masuk' : 'Daftar'}
        </a>
      </p>
    </form>
  );
}
