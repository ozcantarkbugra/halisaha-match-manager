import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Box, Paper, Title, Text, TextInput, PasswordInput, Button, Stack, Alert, Grid } from '@mantine/core';
import { authAPI } from '../services/api';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    name: '',
    surname: '',
    email: '',
    phone: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (formData.password !== formData.confirmPassword) {
      setError('Şifreler eşleşmiyor');
      return;
    }
    if (formData.password.length < 6) {
      setError('Şifre en az 6 karakter olmalıdır');
      return;
    }
    setLoading(true);
    try {
      const response = await authAPI.register({
        username: formData.username,
        password: formData.password,
        name: formData.name,
        surname: formData.surname,
        email: formData.email,
        phone: formData.phone,
      });
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      navigate('/');
    } catch (err) {
      console.error('Kayıt hatası:', err);
      let errorMessage = 'Kayıt başarısız';
      if (err.response) {
        errorMessage = err.response.data?.message || `Sunucu hatası: ${err.response.status}`;
      } else if (err.request) {
        errorMessage = 'Backend sunucusuna bağlanılamıyor. Lütfen backend\'in çalıştığından emin olun.';
      } else {
        errorMessage = err.message || 'Bilinmeyen bir hata oluştu';
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <Paper shadow="xl" radius="md" p="xl" maw={400} w="100%">
        <Stack gap="lg">
          <Box style={{ textAlign: 'center' }}>
            <Title order={1} size="h2" c="dark.7" mb="xs">⚽ Halısaha</Title>
            <Text size="sm" c="dimmed">Kayıt Ol</Text>
          </Box>
          {error && <Alert color="red" title="Hata">{error}</Alert>}
          <form onSubmit={handleSubmit}>
            <Stack gap="md">
              <Grid>
                <Grid.Col span={6}>
                  <TextInput label="Ad" name="name" value={formData.name} onChange={handleChange} />
                </Grid.Col>
                <Grid.Col span={6}>
                  <TextInput label="Soyad" name="surname" value={formData.surname} onChange={handleChange} />
                </Grid.Col>
              </Grid>
              <TextInput label="Kullanıcı Adı *" name="username" value={formData.username} onChange={handleChange} required />
              <TextInput label="E-posta" name="email" type="email" value={formData.email} onChange={handleChange} />
              <TextInput label="Telefon" name="phone" type="tel" value={formData.phone} onChange={handleChange} />
              <PasswordInput label="Şifre *" name="password" value={formData.password} onChange={handleChange} required minLength={6} />
              <PasswordInput label="Şifre Tekrar *" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required minLength={6} />
              <Button type="submit" color="green" fullWidth loading={loading}>
                {loading ? 'Kayıt yapılıyor...' : 'Kayıt Ol'}
              </Button>
            </Stack>
          </form>
          <Text size="sm" c="dimmed" ta="center">
            Zaten hesabınız var mı?{' '}
            <Text component={Link} to="/login" size="sm" fw={600} c="green.7" style={{ textDecoration: 'none' }}>Giriş Yap</Text>
          </Text>
        </Stack>
      </Paper>
    </Box>
  );
};

export default Register;
