const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const bcrypt = require('bcryptjs');

const fixPassword = async (username, newPassword) => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://admin:password@localhost:27017/halisaha?authSource=admin';
    await mongoose.connect(mongoUri);
    console.log('MongoDB bağlandı\n');

    // Şifreyi hash'le
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    // Direkt olarak update et (pre-save hook'u bypass et)
    const result = await User.updateOne(
      { username },
      { $set: { password: hashedPassword } }
    );
    
    if (result.matchedCount === 0) {
      console.log(`Kullanıcı "${username}" bulunamadı.`);
      await mongoose.disconnect();
      return;
    }

    console.log(`✅ Kullanıcı "${username}" için şifre başarıyla güncellendi!`);
    console.log(`   Yeni şifre: ${newPassword}`);
    
    // Test et
    const user = await User.findOne({ username });
    const isMatch = await user.comparePassword(newPassword);
    console.log(`   Şifre testi:`, isMatch ? '✅ Başarılı' : '❌ Başarısız');
    
    await mongoose.disconnect();
  } catch (error) {
    console.error('Hata:', error.message);
    process.exit(1);
  }
};

// Komut satırından argümanları al
const args = process.argv.slice(2);
if (args.length < 2) {
  console.log('Kullanım: node fixPassword.js <kullanıcı_adı> <yeni_şifre>');
  console.log('Örnek: node fixPassword.js admin 123456');
  process.exit(1);
}

const [username, newPassword] = args;
fixPassword(username, newPassword);
