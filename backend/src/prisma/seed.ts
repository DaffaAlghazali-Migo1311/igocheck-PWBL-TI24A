import 'dotenv/config';
import { createHash } from 'node:crypto';
import { db } from './db';

function hashPassword(plain: string): string {
  return createHash('sha256').update(plain).digest('hex');
}

async function seed() {
  console.log('Starting iGoCheck seed...');
  const now = new Date();

  const adminData = {
    email: 'admin@igocheck.local',
    password: hashPassword('Admin123!'),
    name: 'iGoCheck Admin',
    createdAt: now,
    updatedAt: now,
  };

  await db.orm.public.Admin.upsert({
    create: adminData,
    update: {
      name: adminData.name,
      password: adminData.password,
      updatedAt: now,
    },
    conflictOn: { email: adminData.email },
  });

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

  for (const m of modelsData) {
    let modelRow = await db.orm.public.IphoneModel
      .where({ name: m.name })
      .first();

    if (!modelRow) {
      modelRow = await db.orm.public.IphoneModel.create({
        name: m.name,
        series: m.series,
        createdAt: now,
        updatedAt: now,
      });
    }

    for (const p of m.prices) {
      const existingPrice = await db.orm.public.IphonePrice
        .where({
          modelId: modelRow.id,
          storageGb: p.storageGb,
          variant: p.variant,
        })
        .first();

      if (!existingPrice) {
        await db.orm.public.IphonePrice.create({
          modelId: modelRow.id,
          storageGb: p.storageGb,
          variant: p.variant,
          price: p.price,
          createdAt: now,
          updatedAt: now,
        });
      }
    }
  }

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

  for (const d of defectsData) {
    await db.orm.public.DefectItem.upsert({
      create: {
        code: d.code,
        label: d.label,
        deduction: d.deduction,
        description: d.description,
        createdAt: now,
        updatedAt: now,
      },
      update: {
        label: d.label,
        deduction: d.deduction,
        description: d.description,
        updatedAt: now,
      },
      conflictOn: { code: d.code },
    });
  }

  console.log('Seed payload inserted:', {
    admin: adminData.email,
    modelsCount: modelsData.length,
    defectsCount: defectsData.length,
  });
}

seed()
  .then(async () => {
    await db.close();
    console.log('Seed finished.');
    process.exit(0);
  })
  .catch(async (error) => {
    console.error('Seed error:', error);
    await db.close();
    process.exit(1);
  });