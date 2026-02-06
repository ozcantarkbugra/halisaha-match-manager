import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Box, Paper, Title, Text, TextInput, PasswordInput, Button, Stack, Alert, Group } from '@mantine/core';
import { authAPI } from '../services/api';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await authAPI.login(username, password);
      if (!response || !response.data) {
        setError('Sunucudan geçersiz yanıt alındı');
        return;
      }
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      const returnTo = location.state?.returnTo;
      if (returnTo) {
        navigate(returnTo);
      } else if (response.data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      console.error('Login hatası:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Giriş başarısız';
      setError(errorMessage);
      if (err.code === 'ECONNREFUSED' || err.message?.includes('Network Error')) {
        setError('Backend sunucusuna bağlanılamıyor. Lütfen backend\'in çalıştığından emin olun.');
      }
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
            <Text size="sm" c="dimmed">Giriş Yap</Text>
            <Text size="xs" c="green.6" mt="xs">
              Maç katılımları ve diğer özelliklere erişmek için giriş yapın
            </Text>
          </Box>
          {error && (
            <Alert color="red" title="Hata">{error}</Alert>
          )}
          <form onSubmit={handleSubmit}>
            <Stack gap="md">
              <TextInput
                label="Kullanıcı Adı"
                placeholder="Kullanıcı adınız"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
              <PasswordInput
                label="Şifre"
                placeholder="Şifreniz"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Button type="submit" color="green" fullWidth loading={loading}>
                {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
              </Button>
            </Stack>
          </form>
          <Group justify="center" gap="xs">
            <Text size="sm" c="dimmed">Hesabınız yok mu?</Text>
            <Button component={Link} to="/register" variant="light" color="green" size="sm">
              Kayıt Ol
            </Button>
          </Group>
        </Stack>
      </Paper>
    </Box>
  );
};

export default Login;
