import 'dotenv/config';
import { db } from './db.js';

// [storageGb, variant, harga, 1 = ada sumber / 0 = perkiraan]
type Harga = [number, string, number, number];
// [kode, label, potongan, 1 = ada sumber / 0 = perkiraan]
type Part = [string, string, number, number];

const katalog: [string, string, Harga[], Part[]][] = [
  ['iPhone XR', 'iPhone X Series',
    [[64, 'IBOX', 2600000, 0], [128, 'IBOX', 2900000, 0], [256, 'IBOX', 3100000, 0]],
    [['LCD', 'Ganti LCD', 450000, 1], ['BATERAI', 'Ganti baterai', 230000, 1], ['KAMERA', 'Ganti kamera belakang', 308000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 150000, 0], ['PORT_CAS', 'Ganti konektor cas', 170000, 0], ['SPEAKER', 'Ganti speaker', 120000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 390000, 0]]],
  ['iPhone XS', 'iPhone X Series',
    [[64, 'IBOX', 2900000, 0], [256, 'IBOX', 3200000, 0], [512, 'IBOX', 3500000, 0]],
    [['LCD', 'Ganti LCD', 500000, 1], ['BATERAI', 'Ganti baterai', 230000, 1], ['KAMERA', 'Ganti kamera belakang', 308000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 150000, 0], ['PORT_CAS', 'Ganti konektor cas', 170000, 0], ['SPEAKER', 'Ganti speaker', 120000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 390000, 0]]],
  ['iPhone XS Max', 'iPhone X Series',
    [[64, 'IBOX', 3300000, 0], [256, 'IBOX', 3600000, 0], [512, 'IBOX', 4000000, 0]],
    [['LCD', 'Ganti LCD', 560000, 1], ['BATERAI', 'Ganti baterai', 250000, 1], ['KAMERA', 'Ganti kamera belakang', 399000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 160000, 0], ['PORT_CAS', 'Ganti konektor cas', 190000, 0], ['SPEAKER', 'Ganti speaker', 140000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 420000, 0]]],
  ['iPhone 11', 'iPhone 11 Series',
    [[64, 'IBOX', 4599000, 1], [128, 'IBOX', 5100000, 0], [256, 'IBOX', 5500000, 0]],
    [['LCD', 'Ganti LCD', 510000, 1], ['BATERAI', 'Ganti baterai', 270000, 1], ['KAMERA', 'Ganti kamera belakang', 309000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 170000, 0], ['PORT_CAS', 'Ganti konektor cas', 200000, 0], ['SPEAKER', 'Ganti speaker', 150000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 460000, 0]]],
  ['iPhone 11 Pro', 'iPhone 11 Series',
    [[64, 'IBOX', 4900000, 0], [256, 'IBOX', 5400000, 0], [512, 'IBOX', 5900000, 0]],
    [['LCD', 'Ganti LCD', 560000, 1], ['BATERAI', 'Ganti baterai', 280000, 1], ['KAMERA', 'Ganti kamera belakang', 699000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 180000, 0], ['PORT_CAS', 'Ganti konektor cas', 210000, 0], ['SPEAKER', 'Ganti speaker', 150000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 480000, 0]]],
  ['iPhone 11 Pro Max', 'iPhone 11 Series',
    [[64, 'IBOX', 5700000, 0], [256, 'IBOX', 6300000, 0], [512, 'IBOX', 6800000, 0]],
    [['LCD', 'Ganti LCD', 610000, 1], ['BATERAI', 'Ganti baterai', 280000, 1], ['KAMERA', 'Ganti kamera belakang', 709000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 180000, 0], ['PORT_CAS', 'Ganti konektor cas', 210000, 0], ['SPEAKER', 'Ganti speaker', 150000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 480000, 0]]],
  ['iPhone SE (2020)', 'iPhone SE Series',
    [[64, 'IBOX', 2300000, 0], [128, 'IBOX', 2500000, 0], [256, 'IBOX', 2800000, 0]],
    [['LCD', 'Ganti LCD', 330000, 1], ['BATERAI', 'Ganti baterai', 230000, 1], ['KAMERA', 'Ganti kamera belakang', 222000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 150000, 0], ['PORT_CAS', 'Ganti konektor cas', 170000, 0], ['SPEAKER', 'Ganti speaker', 120000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 390000, 0]]],
  ['iPhone 12 mini', 'iPhone 12 Series',
    [[64, 'IBOX', 4900000, 0], [128, 'IBOX', 5400000, 0], [256, 'IBOX', 5900000, 0], [128, 'BEACUKAI', 4699000, 1], [256, 'BEACUKAI', 5099000, 1]],
    [['LCD', 'Ganti LCD', 850000, 1], ['BATERAI', 'Ganti baterai', 370000, 1], ['KAMERA', 'Ganti kamera belakang', 529000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 240000, 0], ['PORT_CAS', 'Ganti konektor cas', 270000, 0], ['SPEAKER', 'Ganti speaker', 200000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 630000, 0]]],
  ['iPhone 12', 'iPhone 12 Series',
    [[64, 'IBOX', 5300000, 0], [128, 'IBOX', 5800000, 0], [256, 'IBOX', 6400000, 0], [64, 'BEACUKAI', 4699000, 1]],
    [['LCD', 'Ganti LCD', 950000, 1], ['BATERAI', 'Ganti baterai', 390000, 1], ['KAMERA', 'Ganti kamera belakang', 529000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 250000, 0], ['PORT_CAS', 'Ganti konektor cas', 290000, 0], ['SPEAKER', 'Ganti speaker', 210000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 660000, 0]]],
  ['iPhone 12 Pro', 'iPhone 12 Series',
    [[128, 'IBOX', 6500000, 0], [256, 'IBOX', 7200000, 0], [512, 'IBOX', 7800000, 0]],
    [['LCD', 'Ganti LCD', 950000, 1], ['BATERAI', 'Ganti baterai', 400000, 1], ['KAMERA', 'Ganti kamera belakang', 1199000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 250000, 0], ['PORT_CAS', 'Ganti konektor cas', 300000, 0], ['SPEAKER', 'Ganti speaker', 220000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 680000, 0]]],
  ['iPhone 12 Pro Max', 'iPhone 12 Series',
    [[128, 'IBOX', 7600000, 0], [256, 'IBOX', 8400000, 0], [512, 'IBOX', 9100000, 0], [256, 'BEACUKAI', 8199000, 1]],
    [['LCD', 'Ganti LCD', 1240000, 1], ['BATERAI', 'Ganti baterai', 440000, 1], ['KAMERA', 'Ganti kamera belakang', 1009000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 280000, 0], ['PORT_CAS', 'Ganti konektor cas', 330000, 0], ['SPEAKER', 'Ganti speaker', 240000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 750000, 0]]],
  ['iPhone SE (2022)', 'iPhone SE Series',
    [[64, 'IBOX', 3400000, 0], [128, 'IBOX', 3700000, 0], [256, 'IBOX', 4100000, 0]],
    [['LCD', 'Ganti LCD', 400000, 1], ['BATERAI', 'Ganti baterai', 230000, 1], ['KAMERA', 'Ganti kamera belakang', 499000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 150000, 0], ['PORT_CAS', 'Ganti konektor cas', 170000, 0], ['SPEAKER', 'Ganti speaker', 120000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 390000, 0]]],
  ['iPhone 13 mini', 'iPhone 13 Series',
    [[128, 'IBOX', 6800000, 0], [256, 'IBOX', 7500000, 0], [512, 'IBOX', 8200000, 0], [128, 'BEACUKAI', 5999000, 1]],
    [['LCD', 'Ganti LCD', 910000, 1], ['BATERAI', 'Ganti baterai', 470000, 1], ['KAMERA', 'Ganti kamera belakang', 409000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 300000, 0], ['PORT_CAS', 'Ganti konektor cas', 350000, 0], ['SPEAKER', 'Ganti speaker', 250000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 800000, 0]]],
  ['iPhone 13', 'iPhone 13 Series',
    [[128, 'IBOX', 8099000, 1], [256, 'IBOX', 8900000, 0], [512, 'IBOX', 9700000, 0], [128, 'BEACUKAI', 7199000, 1]],
    [['LCD', 'Ganti LCD', 920000, 1], ['BATERAI', 'Ganti baterai', 470000, 1], ['KAMERA', 'Ganti kamera belakang', 349000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 299000, 1], ['PORT_CAS', 'Ganti konektor cas', 349000, 1], ['SPEAKER', 'Ganti speaker', 254000, 1], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 799000, 1]]],
  ['iPhone 13 Pro', 'iPhone 13 Series',
    [[128, 'IBOX', 8900000, 0], [256, 'IBOX', 9800000, 0], [512, 'IBOX', 10700000, 0], [1024, 'IBOX', 11600000, 0], [256, 'BEACUKAI', 9599000, 1]],
    [['LCD', 'Ganti LCD', 1410000, 1], ['BATERAI', 'Ganti baterai', 520000, 1], ['KAMERA', 'Ganti kamera belakang', 999000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 330000, 0], ['PORT_CAS', 'Ganti konektor cas', 390000, 0], ['SPEAKER', 'Ganti speaker', 280000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 880000, 0]]],
  ['iPhone 13 Pro Max', 'iPhone 13 Series',
    [[128, 'IBOX', 8700000, 0], [256, 'IBOX', 9699000, 1], [512, 'IBOX', 10700000, 0], [1024, 'IBOX', 11600000, 0], [256, 'BEACUKAI', 10199000, 1]],
    [['LCD', 'Ganti LCD', 1570000, 1], ['BATERAI', 'Ganti baterai', 520000, 1], ['KAMERA', 'Ganti kamera belakang', 1009000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 330000, 0], ['PORT_CAS', 'Ganti konektor cas', 390000, 0], ['SPEAKER', 'Ganti speaker', 280000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 880000, 0]]],
  ['iPhone 14', 'iPhone 14 Series',
    [[128, 'IBOX', 8999000, 1], [256, 'IBOX', 9900000, 0], [512, 'IBOX', 10800000, 0]],
    [['LCD', 'Ganti LCD', 1120000, 1], ['BATERAI', 'Ganti baterai', 550000, 1], ['KAMERA', 'Ganti kamera belakang', 799000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 350000, 0], ['PORT_CAS', 'Ganti konektor cas', 410000, 0], ['SPEAKER', 'Ganti speaker', 300000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 940000, 0]]],
  ['iPhone 14 Plus', 'iPhone 14 Series',
    [[128, 'IBOX', 9599000, 1], [256, 'IBOX', 10600000, 0], [512, 'IBOX', 11500000, 0]],
    [['LCD', 'Ganti LCD', 1110000, 1], ['BATERAI', 'Ganti baterai', 540000, 1], ['KAMERA', 'Ganti kamera belakang', 759000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 340000, 0], ['PORT_CAS', 'Ganti konektor cas', 400000, 0], ['SPEAKER', 'Ganti speaker', 290000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 920000, 0]]],
  ['iPhone 14 Pro', 'iPhone 14 Series',
    [[128, 'IBOX', 10900000, 0], [256, 'IBOX', 12000000, 0], [512, 'IBOX', 13100000, 0], [1024, 'IBOX', 14200000, 0]],
    [['LCD', 'Ganti LCD', 1600000, 1], ['BATERAI', 'Ganti baterai', 550000, 1], ['KAMERA', 'Ganti kamera belakang', 899000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 350000, 0], ['PORT_CAS', 'Ganti konektor cas', 410000, 0], ['SPEAKER', 'Ganti speaker', 300000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 940000, 0]]],
  ['iPhone 14 Pro Max', 'iPhone 14 Series',
    [[128, 'IBOX', 12200000, 0], [256, 'IBOX', 13400000, 0], [512, 'IBOX', 14600000, 0], [1024, 'IBOX', 15900000, 0]],
    [['LCD', 'Ganti LCD', 2380000, 1], ['BATERAI', 'Ganti baterai', 550000, 1], ['KAMERA', 'Ganti kamera belakang', 899000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 350000, 0], ['PORT_CAS', 'Ganti konektor cas', 410000, 0], ['SPEAKER', 'Ganti speaker', 300000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 940000, 0]]],
  ['iPhone 15', 'iPhone 15 Series',
    [[128, 'IBOX', 10999000, 1], [256, 'IBOX', 12100000, 0], [512, 'IBOX', 13200000, 0]],
    [['LCD', 'Ganti LCD', 1500000, 1], ['BATERAI', 'Ganti baterai', 570000, 1], ['KAMERA', 'Ganti kamera belakang', 999000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 360000, 0], ['PORT_CAS', 'Ganti konektor cas', 420000, 0], ['SPEAKER', 'Ganti speaker', 310000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 970000, 0]]],
  ['iPhone 15 Plus', 'iPhone 15 Series',
    [[128, 'IBOX', 11900000, 0], [256, 'IBOX', 13100000, 0], [512, 'IBOX', 14300000, 0]],
    [['LCD', 'Ganti LCD', 1570000, 1], ['BATERAI', 'Ganti baterai', 610000, 1], ['KAMERA', 'Ganti kamera belakang', 1099000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 390000, 0], ['PORT_CAS', 'Ganti konektor cas', 450000, 0], ['SPEAKER', 'Ganti speaker', 330000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 1040000, 0]]],
  ['iPhone 15 Pro', 'iPhone 15 Series',
    [[128, 'IBOX', 13500000, 0], [256, 'IBOX', 14900000, 0], [512, 'IBOX', 16200000, 0], [1024, 'IBOX', 17600000, 0]],
    [['LCD', 'Ganti LCD', 1800000, 1], ['BATERAI', 'Ganti baterai', 620000, 1], ['KAMERA', 'Ganti kamera belakang', 1499000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 390000, 0], ['PORT_CAS', 'Ganti konektor cas', 460000, 0], ['SPEAKER', 'Ganti speaker', 340000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 1050000, 0]]],
  ['iPhone 15 Pro Max', 'iPhone 15 Series',
    [[256, 'IBOX', 15999000, 1], [512, 'IBOX', 16799000, 1], [1024, 'IBOX', 19200000, 0]],
    [['LCD', 'Ganti LCD', 2400000, 1], ['BATERAI', 'Ganti baterai', 690000, 1], ['KAMERA', 'Ganti kamera belakang', 1799000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 440000, 0], ['PORT_CAS', 'Ganti konektor cas', 510000, 0], ['SPEAKER', 'Ganti speaker', 370000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 1170000, 0]]],
  ['iPhone 16e', 'iPhone 16 Series',
    [[128, 'IBOX', 9000000, 0], [256, 'IBOX', 9900000, 0], [512, 'IBOX', 10800000, 0]],
    [['LCD', 'Ganti LCD', 1940000, 1], ['BATERAI', 'Ganti baterai', 610000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 390000, 0], ['PORT_CAS', 'Ganti konektor cas', 450000, 0], ['SPEAKER', 'Ganti speaker', 330000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 1040000, 0]]],
  ['iPhone 16', 'iPhone 16 Series',
    [[128, 'IBOX', 14999000, 1], [256, 'IBOX', 16500000, 0], [512, 'IBOX', 18000000, 0]],
    [['LCD', 'Ganti LCD', 1820000, 1], ['BATERAI', 'Ganti baterai', 600000, 1], ['KAMERA', 'Ganti kamera belakang', 1399000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 380000, 0], ['PORT_CAS', 'Ganti konektor cas', 450000, 0], ['SPEAKER', 'Ganti speaker', 320000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 1020000, 0]]],
  ['iPhone 16 Plus', 'iPhone 16 Series',
    [[128, 'IBOX', 13999000, 1], [256, 'IBOX', 15400000, 0], [512, 'IBOX', 16800000, 0]],
    [['LCD', 'Ganti LCD', 2050000, 1], ['BATERAI', 'Ganti baterai', 620000, 1], ['KAMERA', 'Ganti kamera belakang', 1599000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 390000, 0], ['PORT_CAS', 'Ganti konektor cas', 460000, 0], ['SPEAKER', 'Ganti speaker', 340000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 1050000, 0]]],
  ['iPhone 16 Pro', 'iPhone 16 Series',
    [[128, 'IBOX', 15799000, 1], [256, 'IBOX', 17400000, 0], [512, 'IBOX', 19000000, 0], [1024, 'IBOX', 20500000, 0]],
    [['LCD', 'Ganti LCD', 3000000, 1], ['BATERAI', 'Ganti baterai', 650000, 1], ['KAMERA', 'Ganti kamera belakang', 1899000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 410000, 0], ['PORT_CAS', 'Ganti konektor cas', 480000, 0], ['SPEAKER', 'Ganti speaker', 350000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 1100000, 0]]],
  ['iPhone 16 Pro Max', 'iPhone 16 Series',
    [[256, 'IBOX', 17499000, 1], [512, 'IBOX', 19200000, 0], [1024, 'IBOX', 21000000, 0]],
    [['LCD', 'Ganti LCD', 3400000, 1], ['BATERAI', 'Ganti baterai', 660000, 1], ['KAMERA', 'Ganti kamera belakang', 1999000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 420000, 0], ['PORT_CAS', 'Ganti konektor cas', 490000, 0], ['SPEAKER', 'Ganti speaker', 360000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 1120000, 0]]],
  ['iPhone 17e', 'iPhone 17 Series',
    [[256, 'IBOX', 10500000, 0], [512, 'IBOX', 11600000, 0]],
    []],
  ['iPhone 17', 'iPhone 17 Series',
    [[256, 'IBOX', 17399000, 1], [512, 'IBOX', 19100000, 0]],
    [['LCD', 'Ganti LCD', 3060000, 1], ['BATERAI', 'Ganti baterai', 720000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 460000, 0], ['PORT_CAS', 'Ganti konektor cas', 530000, 0], ['SPEAKER', 'Ganti speaker', 390000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 1220000, 0]]],
  ['iPhone Air', 'iPhone Air Series',
    [[256, 'IBOX', 15300000, 0], [512, 'IBOX', 16999000, 1], [1024, 'IBOX', 18700000, 0]],
    [['BATERAI', 'Ganti baterai', 740000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 470000, 0], ['PORT_CAS', 'Ganti konektor cas', 550000, 0], ['SPEAKER', 'Ganti speaker', 400000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 1260000, 0]]],
  ['iPhone 17 Pro', 'iPhone 17 Series',
    [[256, 'IBOX', 20999000, 1], [512, 'IBOX', 23100000, 0], [1024, 'IBOX', 25200000, 0]],
    [['LCD', 'Ganti LCD', 2580000, 1], ['BATERAI', 'Ganti baterai', 790000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 500000, 0], ['PORT_CAS', 'Ganti konektor cas', 590000, 0], ['SPEAKER', 'Ganti speaker', 430000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 1340000, 0]]],
  ['iPhone 17 Pro Max', 'iPhone 17 Series',
    [[256, 'IBOX', 21999000, 1], [512, 'IBOX', 24200000, 0], [1024, 'IBOX', 26400000, 0], [2048, 'IBOX', 28600000, 0]],
    [['LCD', 'Ganti LCD', 3860000, 1], ['BATERAI', 'Ganti baterai', 830000, 1], ['KACA_BELAKANG', 'Ganti kaca belakang', 530000, 0], ['PORT_CAS', 'Ganti konektor cas', 620000, 0], ['SPEAKER', 'Ganti speaker', 450000, 0], ['FACE_ID', 'Perbaikan Face ID / Touch ID', 1410000, 0]]],
  ['iPhone 18 Pro', 'iPhone 18 Series',
    [],
    []],
  ['iPhone 18 Pro Max', 'iPhone 18 Series',
    [],
    []],
  ['iPhone Duo', 'iPhone Duo Series',
    [],
    []],
];

const slug = (name: string) =>
  name.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/_$/, '');

async function seed() {
  for (const [name, series, prices, parts] of katalog) {
    const model =
      (await db.orm.public.IphoneModel.where({ name }).first()) ??
      (await db.orm.public.IphoneModel.create({ name, series }));

    for (const [storageGb, variant, price, sourced] of prices) {
      const where = { modelId: model.id, storageGb, variant };
      const old = await db.orm.public.IphonePrice.where(where).first();
      if (!old) {
        await db.orm.public.IphonePrice.create({ ...where, price });
      } else if (sourced) {
        // harga perkiraan tidak pernah menimpa data yang sudah ada
        await db.orm.public.IphonePrice.where(where).updateFirst({ price });
      }
    }

    for (const [part, partLabel, deduction, sourced] of parts) {
      const code = `${slug(name)}__${part}`;
      if (await db.orm.public.DefectItem.where({ code }).first()) continue;
      await db.orm.public.DefectItem.create({
        code,
        label: partLabel,
        deduction,
        description: sourced ? 'Biaya servis (EKASERVICE)' : 'Perkiraan',
      });
    }
    console.log(`OK ${name}`);
  }
}

try {
  await seed();
  console.log('Katalog selesai diisi.');
} finally {
  await db.close();
}
