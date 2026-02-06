const mongoose = require('mongoose');
const User = require('./models/User');

async function createAdmin() {
  try {
    // MongoDB'ye authentication ile bağlan
    const uri = process.env.MONGODB_URI || 'mongodb://admin:password@localhost:27017/halisaha?authSource=admin';
    console.log('MongoDB\'ye bağlanılıyor...');
    
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    
    console.log('✓ MongoDB\'ye bağlandı');

    // Kullanıcı zaten var mı kontrol et
    const existingUser = await User.findOne({ username: 'admin' });
    
    if (existingUser) {
      console.log('ℹ Admin kullanıcısı zaten mevcut.');
      console.log('Kullanıcı adı: admin');
      console.log('Mevcut kullanıcı ID:', existingUser._id);
    } else {
      // Yeni admin kullanıcısı oluştur
      console.log('Admin kullanıcısı oluşturuluyor...');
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
    if (error.message.includes('authentication')) {
      console.error('\nMongoDB authentication gerekiyor.');
      console.error('Lütfen MongoDB kullanıcı adı ve şifresini belirtin:');
      console.error('MONGODB_URI=mongodb://username:password@localhost:27017/halisaha');
    }
    await mongoose.connection.close().catch(() => {});
    process.exit(1);
  }
}

createAdmin();
