const mongoose = require('mongoose');
const User = require('./models/User');

async function createAdmin() {
  try {
    // MongoDB'ye bağlan
    await mongoose.connect('mongodb://localhost:27017/halisaha');
    console.log('MongoDB\'ye bağlandı...');

    // Kullanıcı zaten var mı kontrol et
    const existingUser = await User.findOne({ username: 'admin' });
    
    if (existingUser) {
      console.log('ℹ Admin kullanıcısı zaten mevcut.');
      console.log('Kullanıcı adı: admin');
      console.log('Şifre: trk123 (değiştirilmemiş)');
    } else {
      // Yeni admin kullanıcısı oluştur
      const admin = await User.create({
        username: 'admin',
        password: 'trk123',
        role: 'admin'
      });
      
      console.log('✓ Admin kullanıcısı başarıyla oluşturuldu!');
      console.log('Kullanıcı adı: admin');
      console.log('Şifre: trk123');
      console.log('ID:', admin._id);
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('✗ Hata:', error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
}

createAdmin();
