import type { Model } from '../api';

const features = [
  ['Cek harga instan', 'Pilih model, storage, dan kerusakan.'],
  ['Potongan per part', 'Layar, baterai, kamera, dan part lain.'],
  ['Daftar harga', 'Cari harga semua model dalam satu tabel.'],
  ['Riwayat', 'Simpan hasil cek untuk dibandingkan.'],
];

const faq = [
  [
    'Apakah harganya pasti?',
    'Tidak. Ini perkiraan, harga akhir tergantung toko dan kondisi unit.',
  ],
  [
    'Apa beda IBOX, INTER, dan BEACUKAI?',
    'IBOX adalah unit resmi Indonesia. INTER dan BEACUKAI berasal dari luar.',
  ],
  [
    'Perlu akun untuk cek harga?',
    'Tidak. Akun hanya diperlukan untuk menyimpan riwayat.',
  ],
];

export default function Home({ models }: { models: Model[] }) {
  return (
    <>
      <div className="hero">
        <h1>Jual iPhone tanpa tebak harga</h1>
        <p>Estimasi harga bekas sesuai model, storage, dan kondisi part.</p>
        <a className="button light" href="#/cek">
          Cek harga sekarang
        </a>
        <span>{models.length} model tersedia</span>
      </div>
      <div className="grid">
        {features.map(([title, text]) => (
          <article key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <h2>Cara kerja</h2>
      <ol>
        <li>Pilih model dan kapasitas iPhone.</li>
        <li>Centang part yang rusak.</li>
        <li>Lihat estimasi harga, lalu simpan ke riwayat.</li>
      </ol>
      <h2>Pertanyaan umum</h2>
      {faq.map(([question, answer]) => (
        <details key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </>
  );
}
