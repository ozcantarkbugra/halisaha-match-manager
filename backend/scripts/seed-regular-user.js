/**
 * Bir adet normal kullanıcı (rol: user) oluşturur.
 * Aynı kullanıcı adı varsa tekrar oluşturmaz.
 *
 * Kullanım: node scripts/seed-regular-user.js
 * (backend klasöründen çalıştırın)
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const mongoUri = process.env.MONGODB_URI || 'mongodb://admin:password@localhost:27017/halisaha?authSource=admin';

const DEFAULT_USER = {
  username: 'kullanici',
  password: 'sifre123',
  name: 'Test',
  surname: 'Kullanıcı',
  role: 'user',
};

async function seedRegularUser() {
  try {
    await mongoose.connect(mongoUri);
    console.log('MongoDB bağlantısı başarılı.\n');

    const existing = await User.findOne({ username: DEFAULT_USER.username });
    if (existing) {
      console.log('Bu kullanıcı zaten var:', DEFAULT_USER.username);
      await mongoose.connection.close();
      process.exit(0);
      return;
    }

    const user = await User.create(DEFAULT_USER);

    console.log('✓ Normal kullanıcı oluşturuldu:');
    console.log('  Kullanıcı adı:', user.username);
    console.log('  Şifre: sifre123');
    console.log('  Ad Soyad:', user.name, user.surname);
    console.log('  Rol: user');
    console.log('  ID:', user._id.toString());

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Hata:', error.message);
    process.exit(1);
  }
}

seedRegularUser();
