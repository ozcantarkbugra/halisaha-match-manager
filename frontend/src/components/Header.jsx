import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Group, Button, Text, Box } from '@mantine/core';
import { authAPI } from '../services/api';

const Header = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {}
    }
    const token = localStorage.getItem('token');
    if (token && !storedUser) {
      authAPI.getMe()
        .then(response => {
          setUser(response.data);
          localStorage.setItem('user', JSON.stringify(response.data));
        })
        .catch(() => {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
        });
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  return (
    <Box component="nav" style={{ backgroundColor: 'var(--mantine-color-white)', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: 24 }}>
      <Box style={{ maxWidth: 1152, margin: '0 auto', padding: '12px 16px' }}>
        <Group justify="space-between" wrap="nowrap">
          <Text component={Link} to="/" fw={700} size="xl" c="green.6" style={{ textDecoration: 'none' }}>
            ⚽ Halısaha
          </Text>
          <Group gap="md">
            <Text component={Link} to="/" size="sm" c="dark.6" style={{ textDecoration: 'none' }}>🏠 Dashboard</Text>
            <Text component={Link} to="/calendar" size="sm" c="dark.6" style={{ textDecoration: 'none' }}>📅 Takvim</Text>
            {user ? (
              <>
                <Text component={Link} to="/profile" size="sm" c="dark.6" style={{ textDecoration: 'none' }}>
                  👤 {user.name || user.username}
                </Text>
                {user.role === 'admin' && (
                  <Button component={Link} to="/admin" size="xs" color="violet">⚙️ Admin Panel</Button>
                )}
                <Button size="xs" color="red" onClick={handleLogout}>Çıkış</Button>
              </>
            ) : (
              <>
                <Text component={Link} to="/login" size="sm" c="dark.6" style={{ textDecoration: 'none' }}>Giriş Yap</Text>
                <Button component={Link} to="/register" size="xs" color="green">Kayıt Ol</Button>
              </>
            )}
          </Group>
        </Group>
      </Box>
    </Box>
  );
};

export default Header;
