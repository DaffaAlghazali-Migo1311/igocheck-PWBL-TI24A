import 'dotenv/config';
import 'temporal-polyfill/global';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };

const url = process.env['DATABASE_URL'];
if (!url) {
  throw new Error('DATABASE_URL belum diisi. Salin .env.example menjadi .env.');
}

export const db = postgres({
  contract: contractFromJson<Contract>(contractJson),
  url,
});
