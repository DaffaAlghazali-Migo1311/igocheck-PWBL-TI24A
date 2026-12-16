import 'dotenv/config';
import { createHash } from 'node:crypto';
import { db } from './db';

function hashPassword(plain: string): string {
  return createHash('sha256').update(plain).digest('hex');
}

async function seed() {
  console.log('Starting iGoCheck seed...');

  const adminData = {
    email: 'admin@igocheck.local',
    password: hashPassword('Admin123!'),
    name: 'iGoCheck Admin',
  };

  const modelsData = [
    {
      name: 'iPhone 13',
      series: 'iPhone 13 Series',
      prices: [
        { storageGb: 128, variant: 'iBOX', price: 6800000 },
        { storageGb: 256, variant: 'iBOX', price: 7600000 },
        { storageGb: 128, variant: 'INTER', price: 6200000 },
      ],
    },
    {
      name: 'iPhone 14',
      series: 'iPhone 14 Series',
      prices: [
        { storageGb: 128, variant: 'iBOX', price: 8200000 },
        { storageGb: 256, variant: 'iBOX', price: 9100000 },
        { storageGb: 128, variant: 'INTER', price: 7500000 },
      ],
    },
    {
      name: 'iPhone 15',
      series: 'iPhone 15 Series',
      prices: [
        { storageGb: 128, variant: 'iBOX', price: 10500000 },
        { storageGb: 256, variant: 'iBOX', price: 11800000 },
        { storageGb: 128, variant: 'INTER', price: 9600000 },
      ],
    },
    {
      name: 'iPhone 15 Pro',
      series: 'iPhone 15 Series',
      prices: [
        { storageGb: 128, variant: 'iBOX', price: 14200000 },
        { storageGb: 256, variant: 'iBOX', price: 15800000 },
        { storageGb: 256, variant: 'INTER', price: 14500000 },
      ],
    },
  ];

  const defectsData = [
    {
      code: 'LCD_SHADOW',
      label: 'Layar Shadow / Burn-in',
      deduction: 350000,
      description: 'Terdapat bayangan pada layar saat tampilan terang',
    },
    {
      code: 'BH_LOW',
      label: 'Battery Health di bawah 80%',
      deduction: 250000,
      description: 'Kesehatan baterai menurun dan perlu penggantian',
    },
    {
      code: 'TRUETONE_OFF',
      label: 'True Tone Tidak Aktif',
      deduction: 200000,
      description: 'Fitur True Tone hilang atau tidak berfungsi',
    },
    {
      code: 'BODY_DENT',
      label: 'Lecet Berat / Penyok pada Frame',
      deduction: 150000,
      description: 'Terdapat dent atau goresan dalam pada bodi',
    },
  ];

  // Gunakan instance `db` untuk menyimpan data sesuai method di @prisma/orm-postgres/runtime
  console.log('DB client ready:', typeof db);
  console.log('Seed payload prepared:', {
    admin: adminData.email,
    modelsCount: modelsData.length,
    defectsCount: defectsData.length,
  });
}

seed()
  .then(() => {
    console.log('Seed finished.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Seed error:', error);
    process.exit(1);
  });