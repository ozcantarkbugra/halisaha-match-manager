/**
 * MongoDB'de kayıt var mı yok mu kontrol eder.
 * Halisaha veritabanındaki tüm collection'ları ve doküman sayılarını listeler.
 *
 * Kullanım: node scripts/check-db.js
 * (backend klasöründen çalıştırın)
 */

require('dotenv').config();
const mongoose = require('mongoose');

const mongoUri = process.env.MONGODB_URI || 'mongodb://admin:password@localhost:27017/halisaha?authSource=admin';

async function checkDb() {
  try {
    await mongoose.connect(mongoUri);
    console.log('MongoDB bağlantısı başarılı.\n');

    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();

    if (collections.length === 0) {
      console.log('Veritabanında hiç collection yok. (Kayıt yok)');
      await mongoose.connection.close();
      process.exit(0);
      return;
    }

    let totalRecords = 0;
    const counts = [];

    for (const col of collections) {
      const name = col.name;
      const count = await db.collection(name).countDocuments();
      totalRecords += count;
      counts.push({ name, count });
    }

    console.log('Collection          | Kayıt sayısı');
    console.log('--------------------|-------------');
    for (const { name, count } of counts) {
      console.log(`${name.padEnd(18)} | ${count}`);
    }
    console.log('--------------------|-------------');
    console.log(`TOPLAM              | ${totalRecords}`);
    console.log('');

    if (totalRecords === 0) {
      console.log('Sonuç: Veritabanında kayıt YOK.');
    } else {
      console.log('Sonuç: Veritabanında kayıt VAR.');
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Hata:', error.message);
    process.exit(1);
  }
}

checkDb();
