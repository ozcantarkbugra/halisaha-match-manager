import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Title, Text, Paper, Group, Stack, Button, Grid, Badge } from '@mantine/core';
import { matchesAPI, attendanceAPI, authAPI } from '../services/api';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [upcomingMatches, setUpcomingMatches] = useState([]);
  const [myMatches, setMyMatches] = useState([]);
  const [stats, setStats] = useState({
    totalMatches: 0,
    myAttendances: 0,
    comingMatches: 0,
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Kullanıcı bilgilerini yükle
      let currentUser = null;
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const userResponse = await authAPI.getMe();
          currentUser = userResponse.data;
          setUser(currentUser);
        } catch (error) {
          console.error('Kullanıcı bilgileri yüklenemedi:', error);
        }
      }

      // Maçları yükle
      const matchesResponse = await matchesAPI.getAll();
      const allMatches = matchesResponse.data;
      
      // Gelecek maçları filtrele
      const now = new Date();
      const upcoming = allMatches
        .filter(match => {
          const matchDate = new Date(match.date);
          return matchDate >= now && match.status === 'scheduled';
        })
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, 5);

      setUpcomingMatches(upcoming);

      // Kullanıcı giriş yapmışsa kendi maçlarını yükle
      let myMatchesList = [];
      if (currentUser) {
        for (const match of allMatches) {
          try {
            const attendanceResponse = await attendanceAPI.getByMatchId(match._id);
            const myAttendance = attendanceResponse.data.find(
              a => a.name === currentUser.name && a.surname === currentUser.surname
            );
            if (myAttendance) {
              myMatchesList.push({ ...match, attendance: myAttendance });
            }
          } catch (error) {
            console.error('Katılım bilgisi yüklenemedi:', error);
          }
        }
        setMyMatches(myMatchesList.slice(0, 5));
      }

      // İstatistikleri hesapla
      setStats({
        totalMatches: allMatches.length,
        myAttendances: myMatchesList.length,
        comingMatches: upcoming.length,
      });
    } catch (error) {
      console.error('Veriler yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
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
        <Box mb="xl">
          <Title order={1} size="h2" c="white" mb="xs">⚽ Halısaha Dashboard</Title>
          {user && (
            <Text size="lg" c="white">Hoş geldin, {user.name} {user.surname}!</Text>
          )}
        </Box>

        <Grid mb="xl">
          <Grid.Col span={{ base: 12, md: 4 }}>
            <Paper shadow="md" radius="md" p="lg">
              <Group justify="space-between">
                <div>
                  <Text size="sm" c="dimmed">Toplam Maç</Text>
                  <Title order={2}>{stats.totalMatches}</Title>
                </div>
                <Text size="xl">📅</Text>
              </Group>
            </Paper>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <Paper shadow="md" radius="md" p="lg">
              <Group justify="space-between">
                <div>
                  <Text size="sm" c="dimmed">Yaklaşan Maçlar</Text>
                  <Title order={2}>{stats.comingMatches}</Title>
                </div>
                <Text size="xl">⚽</Text>
              </Group>
            </Paper>
          </Grid.Col>
          {user && (
            <Grid.Col span={{ base: 12, md: 4 }}>
              <Paper shadow="md" radius="md" p="lg">
                <Group justify="space-between">
                  <div>
                    <Text size="sm" c="dimmed">Katıldığım Maçlar</Text>
                    <Title order={2}>{stats.myAttendances}</Title>
                  </div>
                  <Text size="xl">👤</Text>
                </Group>
              </Paper>
            </Grid.Col>
          )}
        </Grid>

        <Grid>
          <Grid.Col span={{ base: 12, lg: 6 }}>
            <Paper shadow="md" radius="md" p="lg">
              <Title order={2} mb="md">Yaklaşan Maçlar</Title>
              {upcomingMatches.length === 0 ? (
                <Text c="dimmed">Yaklaşan maç yok.</Text>
              ) : (
                <Stack gap="sm">
                  {upcomingMatches.map((match) => (
                    <Paper key={match._id} withBorder p="md" radius="md" style={{ cursor: 'pointer' }} onClick={() => navigate('/match/' + match._id)}>
                      <Group justify="space-between" wrap="nowrap">
                        <div>
                          <Text fw={600}>{new Date(match.date).toLocaleDateString('tr-TR')} - {match.time}</Text>
                          <Text size="sm" c="dimmed">{match.location}</Text>
                          <Text size="xs" c="dimmed" mt={4}>{match.format}</Text>
                        </div>
                        <Badge color="green" size="sm">{match.teamNames[0]} vs {match.teamNames[1]}</Badge>
                      </Group>
                    </Paper>
                  ))}
                </Stack>
              )}
            </Paper>
          </Grid.Col>

          {user ? (
            <Grid.Col span={{ base: 12, lg: 6 }}>
              <Paper shadow="md" radius="md" p="lg">
                <Title order={2} mb="md">Katıldığım Maçlar</Title>
                {myMatches.length === 0 ? (
                  <Text c="dimmed">Henüz hiçbir maça katılmadınız.</Text>
                ) : (
                  <Stack gap="sm">
                    {myMatches.map((match) => (
                      <Paper key={match._id} withBorder p="md" radius="md" style={{ cursor: 'pointer' }} onClick={() => navigate('/match/' + match._id)}>
                        <Group justify="space-between">
                          <div>
                            <Text fw={600}>{new Date(match.date).toLocaleDateString('tr-TR')} - {match.time}</Text>
                            <Text size="sm" c="dimmed">{match.location}</Text>
                            {match.attendance && (
                              <Group gap="xs" mt="xs">
                                <Badge color={match.attendance.status === 'coming' ? 'green' : 'red'} size="xs">
                                  {match.attendance.status === 'coming' ? '✓ Geleceğim' : '✗ Gelemeyeceğim'}
                                </Badge>
                                {match.attendance.team && (
                                  <Badge color="blue" size="xs">Takım {match.attendance.team}</Badge>
                                )}
                              </Group>
                            )}
                          </div>
                        </Group>
                      </Paper>
                    ))}
                  </Stack>
                )}
              </Paper>
            </Grid.Col>
          ) : (
            <Grid.Col span={{ base: 12, lg: 6 }}>
              <Paper shadow="md" radius="md" p="lg">
                <Title order={2} mb="md">Giriş Yapın</Title>
                <Text c="dimmed" mb="md">
                  Maçlara katılmak ve takım seçmek için giriş yapmanız gerekiyor.
                </Text>
                <Button color="green" fullWidth onClick={() => navigate('/login')}>Giriş Yap</Button>
                <Group justify="center" gap="xs" mt="md">
                  <Text size="sm" c="dimmed">Hesabınız yok mu?</Text>
                  <Button variant="light" color="green" size="sm" onClick={() => navigate('/register')}>
                    Kayıt Ol
                  </Button>
                </Group>
              </Paper>
            </Grid.Col>
          )}
        </Grid>

        <Paper shadow="md" radius="md" p="lg" mt="xl">
          <Title order={2} mb="md">Hızlı Erişim</Title>
          <Grid>
            <Grid.Col span={{ base: 6, md: 3 }}>
              <Button variant="light" color="blue" fullWidth onClick={() => navigate('/calendar')} style={{ height: 'auto', padding: 16 }}>
                <Stack gap={4} align="center">
                  <Text size="xl">📅</Text>
                  <Text fw={600}>Takvim</Text>
                </Stack>
              </Button>
            </Grid.Col>
            {user && (
              <Grid.Col span={{ base: 6, md: 3 }}>
                <Button variant="light" color="green" fullWidth onClick={() => navigate('/profile')} style={{ height: 'auto', padding: 16 }}>
                  <Stack gap={4} align="center">
                    <Text size="xl">👤</Text>
                    <Text fw={600}>Profilim</Text>
                  </Stack>
                </Button>
              </Grid.Col>
            )}
            {user?.role === 'admin' && (
              <Grid.Col span={{ base: 6, md: 3 }}>
                <Button variant="light" color="violet" fullWidth onClick={() => navigate('/admin')} style={{ height: 'auto', padding: 16 }}>
                  <Stack gap={4} align="center">
                    <Text size="xl">⚙️</Text>
                    <Text fw={600}>Admin</Text>
                  </Stack>
                </Button>
              </Grid.Col>
            )}
          </Grid>
        </Paper>
      </Box>
    </Box>
  );
};

export default Dashboard;
