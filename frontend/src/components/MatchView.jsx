import React from 'react';
import { Paper, Title, Text, Grid, Group, Box } from '@mantine/core';
import GoogleMapsLink from './GoogleMapsLink';
import WeatherWidget from './WeatherWidget';

const MatchView = ({ match }) => {
  if (!match) {
    return <Text ta="center" c="dimmed">Maç bilgileri yükleniyor...</Text>;
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('tr-TR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <Paper shadow="md" radius="md" p="lg" mb="lg">
      <Box ta="center" mb="lg">
        <Title order={1} size="h3">⚽ Maç Detayları</Title>
      </Box>

      <Grid>
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Box mb="md">
            <Text size="sm" fw={600} c="dimmed" mb={4}>Tarih</Text>
            <Text size="lg">{formatDate(match.date)}</Text>
          </Box>
          <Box mb="md">
            <Text size="sm" fw={600} c="dimmed" mb={4}>Saat</Text>
            <Text size="lg">{match.time}</Text>
          </Box>
          <Box mb="md">
            <Text size="sm" fw={600} c="dimmed" mb={4}>Konum</Text>
            <GoogleMapsLink location={match.location} coords={match.locationCoords} />
          </Box>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 6 }}>
          <Box mb="md">
            <Text size="sm" fw={600} c="dimmed" mb={4}>Format</Text>
            <Text size="lg">{match.format}</Text>
          </Box>
          <Box mb="md">
            <Text size="sm" fw={600} c="dimmed" mb={4}>Takımlar</Text>
            <Group gap="md">
              {match.teamNames.map((team, index) => (
                <Paper key={index} p="sm" radius="md" bg="green.0">
                  <Text fw={600} c="green.8">{team}</Text>
                </Paper>
              ))}
            </Group>
          </Box>
        </Grid.Col>

        <Grid.Col span={12}>
          <Box mt="md">
            <WeatherWidget locationCoords={match.locationCoords} date={match.date} />
          </Box>
        </Grid.Col>
      </Grid>
    </Paper>
  );
};

export default MatchView;
