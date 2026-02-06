const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');

const listUsers = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://admin:password@localhost:27017/halisaha?authSource=admin';
    await mongoose.connect(mongoUri);
    console.log('MongoDB bağlandı\n');

    const users = await User.find({}).select('-password').lean();
    
    if (users.length === 0) {
      console.log('Veritabanında kullanıcı bulunamadı.');
    } else {
      console.log(`Toplam ${users.length} kullanıcı bulundu:\n`);
      console.log('='.repeat(80));
      users.forEach((user, index) => {
        console.log(`\n${index + 1}. Kullanıcı:`);
        console.log(`   Kullanıcı Adı: ${user.username}`);
        console.log(`   Ad: ${user.name || 'Belirtilmemiş'}`);
        console.log(`   Soyad: ${user.surname || 'Belirtilmemiş'}`);
        console.log(`   Email: ${user.email || 'Belirtilmemiş'}`);
        console.log(`   Telefon: ${user.phone || 'Belirtilmemiş'}`);
        console.log(`   Rol: ${user.role}`);
        console.log(`   Oluşturulma: ${new Date(user.createdAt).toLocaleString('tr-TR')}`);
      });
      console.log('\n' + '='.repeat(80));
    }

    await mongoose.disconnect();
  } catch (error) {
    console.error('Hata:', error.message);
    process.exit(1);
  }
};

listUsers();
