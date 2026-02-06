const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');

const resetPassword = async (username, newPassword) => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://admin:password@localhost:27017/halisaha?authSource=admin';
    await mongoose.connect(mongoUri);
    console.log('MongoDB bağlandı\n');

    const user = await User.findOne({ username });
    
    if (!user) {
      console.log(`Kullanıcı "${username}" bulunamadı.`);
      await mongoose.disconnect();
      return;
    }

    // Şifreyi direkt olarak hash'leyerek güncelle
    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    console.log(`✅ Kullanıcı "${username}" için şifre başarıyla güncellendi!`);
    console.log(`   Yeni şifre: ${newPassword}`);
    
    await mongoose.disconnect();
  } catch (error) {
    console.error('Hata:', error.message);
    process.exit(1);
  }
};

// Komut satırından argümanları al
const args = process.argv.slice(2);
if (args.length < 2) {
  console.log('Kullanım: node resetPassword.js <kullanıcı_adı> <yeni_şifre>');
  console.log('Örnek: node resetPassword.js admin 123456');
  process.exit(1);
}

const [username, newPassword] = args;
resetPassword(username, newPassword);
