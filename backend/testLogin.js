const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');

const testLogin = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://admin:password@localhost:27017/halisaha?authSource=admin';
    await mongoose.connect(mongoUri);
    console.log('MongoDB bağlandı\n');

    const user = await User.findOne({ username: 'admin' });
    
    if (!user) {
      console.log('Kullanıcı bulunamadı');
      await mongoose.disconnect();
      return;
    }

    console.log('Kullanıcı bulundu:');
    console.log('Username:', user.username);
    console.log('Password hash:', user.password.substring(0, 20) + '...');
    console.log('Role:', user.role);
    
    // Şifreyi test et
    const testPassword = '123456';
    const isMatch = await user.comparePassword(testPassword);
    console.log(`\nŞifre "${testPassword}" testi:`, isMatch ? '✅ Eşleşiyor' : '❌ Eşleşmiyor');
    
    // Eğer eşleşmiyorsa, şifreyi yeniden hash'le
    if (!isMatch) {
      console.log('\nŞifre eşleşmediği için yeniden hash\'leniyor...');
      const bcrypt = require('bcryptjs');
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(testPassword, salt);
      await user.save();
      console.log('✅ Şifre güncellendi');
      
      // Tekrar test et
      const isMatch2 = await user.comparePassword(testPassword);
      console.log(`Şifre "${testPassword}" tekrar testi:`, isMatch2 ? '✅ Eşleşiyor' : '❌ Eşleşmiyor');
    }
    
    await mongoose.disconnect();
  } catch (error) {
    console.error('Hata:', error.message);
    process.exit(1);
  }
};

testLogin();
