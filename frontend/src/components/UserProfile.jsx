import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Paper, Title, Text, Button, Stack } from '@mantine/core';
import { authAPI } from '../services/api';

const UserProfile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const response = await authAPI.getMe();
      setUser(response.data);
    } catch (error) {
      console.error('Kullanıcı bilgileri yüklenemedi:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (loading) {
    return (
      <Box style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Text size="xl" c="white">Yükleniyor...</Text>
      </Box>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <Box style={{ minHeight: '100vh', padding: 32 }}>
      <Box maw={800} mx="auto">
        <Paper shadow="md" radius="md" p="lg">
          <Box style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <Title order={1}>👤 Profilim</Title>
            <Button color="red" onClick={handleLogout}>Çıkış Yap</Button>
          </Box>

          <Stack gap="md">
            <div>
              <Text size="sm" fw={600} c="dimmed" mb={4}>Kullanıcı Adı</Text>
              <Text>{user.username}</Text>
            </div>
            {user.name && (
              <div>
                <Text size="sm" fw={600} c="dimmed" mb={4}>Ad</Text>
                <Text>{user.name}</Text>
              </div>
            )}
            {user.surname && (
              <div>
                <Text size="sm" fw={600} c="dimmed" mb={4}>Soyad</Text>
                <Text>{user.surname}</Text>
              </div>
            )}
            {user.email && (
              <div>
                <Text size="sm" fw={600} c="dimmed" mb={4}>E-posta</Text>
                <Text>{user.email}</Text>
              </div>
            )}
            <div>
              <Text size="sm" fw={600} c="dimmed" mb={4}>Rol</Text>
              <Text>{user.role === 'admin' ? '👑 Yönetici' : '👤 Kullanıcı'}</Text>
            </div>
          </Stack>

          {user.role === 'admin' && (
            <Box mt="xl" pt="md" style={{ borderTop: '1px solid var(--mantine-color-default-border)' }}>
              <Button component="a" href="/admin" color="green">Admin Paneline Git</Button>
            </Box>
          )}
        </Paper>
      </Box>
    </Box>
  );
};

export default UserProfile;
