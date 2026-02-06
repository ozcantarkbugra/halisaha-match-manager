import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Box, Title, Text, Paper, Group, Button, Stack, Grid } from '@mantine/core';
import MatchForm from '../components/MatchForm';
import { matchesAPI } from '../services/api';

const Admin = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error('Kullanıcı bilgisi parse edilemedi:', e);
      }
    }
    loadMatches();
  }, []);

  const loadMatches = async () => {
    try {
      const response = await matchesAPI.getAll();
      setMatches(response.data);
    } catch (error) {
      console.error('Maçlar yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleMatchCreated = () => {
    loadMatches();
  };

  const copyMatchLink = (matchId) => {
    const link = `${window.location.origin}/match/${matchId}`;
    navigator.clipboard.writeText(link);
    alert('Link kopyalandı!');
  };

  if (loading) {
    return (
      <Box style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Text size="xl" c="white">Yükleniyor...</Text>
      </Box>
    );
  }

  return (
    <Box style={{ minHeight: '100vh', padding: 32 }}>
      <Box maw={1152} mx="auto">
        <Group justify="space-between" mb="xl" wrap="wrap" gap="md">
          <Title order={1} c="white">⚽ Admin Paneli</Title>
          <Group>
            {user?.username && (
              <Text size="sm" c="white">Hoş geldin, {user.username}</Text>
            )}
            {user && (
              <Button color="red" size="sm" onClick={handleLogout}>Çıkış Yap</Button>
            )}
          </Group>
        </Group>

        <Grid>
          <Grid.Col span={{ base: 12, lg: 8 }}>
            <MatchForm onMatchCreated={handleMatchCreated} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, lg: 4 }}>
            <Paper shadow="md" radius="md" p="lg">
              <Title order={2} mb="md">Mevcut Maçlar</Title>
              {matches.length === 0 ? (
                <Text c="dimmed">Henüz maç oluşturulmamış.</Text>
              ) : (
                <Stack gap="sm">
                  {matches.map((match) => (
                    <Paper key={match._id} withBorder p="md" radius="md" style={{ cursor: 'pointer' }} onClick={() => navigate(`/match/${match._id}`)}>
                      <Text fw={600}>{new Date(match.date).toLocaleDateString('tr-TR')} - {match.time}</Text>
                      <Text size="sm" c="dimmed">{match.location}</Text>
                      <Text size="xs" c="dimmed" mt={4}>{match.format}</Text>
                      <Group gap="xs" mt="sm" onClick={(e) => e.stopPropagation()}>
                        <Button size="xs" color="blue" onClick={() => navigate(`/match/${match._id}`)}>Maça Git</Button>
                        <Button size="xs" color="green" onClick={() => copyMatchLink(match._id)}>Linki Kopyala</Button>
                        <Button component={Link} to={`/match/${match._id}`} target="_blank" rel="noopener noreferrer" size="xs" color="violet">QR Kod</Button>
                      </Group>
                    </Paper>
                  ))}
                </Stack>
              )}
            </Paper>
          </Grid.Col>
        </Grid>
      </Box>
    </Box>
  );
};

export default Admin;
