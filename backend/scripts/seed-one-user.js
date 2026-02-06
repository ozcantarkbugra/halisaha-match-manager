/**
 * MongoDB'de kayıt kontrolü yapar; kullanıcı yoksa bir admin kullanıcısı oluşturur.
 *
 * Kullanım: node scripts/seed-one-user.js
 * (backend klasöründen çalıştırın)
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const mongoUri = process.env.MONGODB_URI || 'mongodb://admin:password@localhost:27017/halisaha?authSource=admin';

async function seedOneUser() {
  try {
    await mongoose.connect(mongoUri);
    console.log('MongoDB bağlantısı başarılı.\n');

    const userCount = await User.countDocuments();
    console.log('Mevcut kullanıcı sayısı:', userCount);

    if (userCount > 0) {
      console.log('Kayıt zaten var. Yeni kullanıcı oluşturulmadı.');
      await mongoose.connection.close();
      process.exit(0);
      return;
    }

    const admin = await User.create({
      username: 'admin',
      password: 'trk123',
      name: 'Admin',
      surname: 'Kullanıcı',
      role: 'admin',
    });

    console.log('\n✓ Bir kayıt oluşturuldu (admin kullanıcısı):');
    console.log('  Kullanıcı adı: admin');
    console.log('  Şifre: trk123');
    console.log('  Rol: admin');
    console.log('  ID:', admin._id.toString());

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Hata:', error.message);
    process.exit(1);
  }
}

seedOneUser();
