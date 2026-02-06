import React, { useState } from 'react';
import { Paper, Title, Text, TextInput, NumberInput, Button, Alert, Stack, Grid, Group, Select, Box } from '@mantine/core';
import { matchesAPI } from '../services/api';

const MatchResultForm = ({ match, onResultSaved }) => {
  const [formData, setFormData] = useState({
    team1Score: match?.result?.team1Score || 0,
    team2Score: match?.result?.team2Score || 0,
    scorers: match?.result?.scorers || [],
  });
  const [newScorer, setNewScorer] = useState({
    playerName: '',
    playerSurname: '',
    team: 1,
    minute: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: parseInt(value) || 0,
    });
  };

  const handleAddScorer = () => {
    if (!newScorer.playerName || !newScorer.playerSurname || !newScorer.minute) {
      alert('Lütfen tüm golcü bilgilerini doldurun');
      return;
    }

    setFormData({
      ...formData,
      scorers: [...formData.scorers, { ...newScorer, minute: parseInt(newScorer.minute) }],
    });

    setNewScorer({
      playerName: '',
      playerSurname: '',
      team: 1,
      minute: '',
    });
  };

  const handleRemoveScorer = (index) => {
    setFormData({
      ...formData,
      scorers: formData.scorers.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await matchesAPI.updateResult(match._id, {
        team1Score: formData.team1Score,
        team2Score: formData.team2Score,
        scorers: formData.scorers,
      });

      if (onResultSaved) {
        onResultSaved();
      }
      alert('Maç sonucu kaydedildi!');
    } catch (err) {
      setError(err.response?.data?.message || 'Sonuç kaydedilemedi');
    } finally {
      setLoading(false);
    }
  };

  if (match?.status === 'completed' && match?.result) {
    return (
      <Paper shadow="md" radius="md" p="lg" mb="lg">
        <Title order={2} mb="md">Maç Sonucu</Title>
        <Stack align="center" gap="md">
          <Group justify="center" gap="lg" mb="md">
            <Stack align="center" gap={4}>
              <Text size="sm" c="dimmed">{match.teamNames[0]}</Text>
              <Text size="xl" fw={700} c="blue.6">{match.result.team1Score}</Text>
            </Stack>
            <Text size="xl">-</Text>
            <Stack align="center" gap={4}>
              <Text size="sm" c="dimmed">{match.teamNames[1]}</Text>
              <Text size="xl" fw={700} c="red.6">{match.result.team2Score}</Text>
            </Stack>
          </Group>
          {match.result.scorers && match.result.scorers.length > 0 && (
            <Box w="100%">
              <Text fw={600} mb="xs">Golcüler:</Text>
              <Stack gap={4}>
                {match.result.scorers.map((scorer, index) => (
                  <Text key={index} size="sm">
                    {scorer.playerName} {scorer.playerSurname} ({scorer.minute}') - {match.teamNames[scorer.team - 1]}
                  </Text>
                ))}
              </Stack>
            </Box>
          )}
        </Stack>
      </Paper>
    );
  }

  return (
    <Paper shadow="md" radius="md" p="lg" mb="lg">
      <Title order={2} mb="md">Maç Sonucu Gir</Title>

      {error && <Alert color="red" mb="md">{error}</Alert>}

      <form onSubmit={handleSubmit}>
        <Stack gap="md">
          <Grid>
            <Grid.Col span={6}>
              <NumberInput name="team1Score" label={match?.teamNames[0] || 'Takım 1'} value={formData.team1Score} onChange={(v) => setFormData({ ...formData, team1Score: parseInt(v) || 0 })} min={0} size="lg" />
            </Grid.Col>
            <Grid.Col span={6}>
              <NumberInput name="team2Score" label={match?.teamNames[1] || 'Takım 2'} value={formData.team2Score} onChange={(v) => setFormData({ ...formData, team2Score: parseInt(v) || 0 })} min={0} size="lg" />
            </Grid.Col>
          </Grid>

          <div>
            <Text size="sm" fw={500} mb="xs">Golcüler</Text>
            <Stack gap="xs" mb="xs">
              {formData.scorers.map((scorer, index) => (
                <Group key={index} justify="space-between" p="sm" bg="gray.0" style={{ borderRadius: 4 }}>
                  <Text size="sm" style={{ flex: 1 }}>
                    {scorer.playerName} {scorer.playerSurname} ({scorer.minute}') - {match?.teamNames[scorer.team - 1]}
                  </Text>
                  <Button type="button" variant="subtle" color="red" size="compact-xs" onClick={() => handleRemoveScorer(index)}>✕</Button>
                </Group>
              ))}
            </Stack>

            <Grid>
              <Grid.Col span={3}>
                <TextInput placeholder="Ad" value={newScorer.playerName} onChange={(e) => setNewScorer({ ...newScorer, playerName: e.target.value })} size="sm" />
              </Grid.Col>
              <Grid.Col span={3}>
                <TextInput placeholder="Soyad" value={newScorer.playerSurname} onChange={(e) => setNewScorer({ ...newScorer, playerSurname: e.target.value })} size="sm" />
              </Grid.Col>
              <Grid.Col span={3}>
                <Select value={String(newScorer.team)} onChange={(v) => setNewScorer({ ...newScorer, team: parseInt(v) })} data={[{ value: '1', label: match?.teamNames[0] || 'Takım 1' }, { value: '2', label: match?.teamNames[1] || 'Takım 2' }]} size="sm" />
              </Grid.Col>
              <Grid.Col span={3}>
                <Group gap={4}>
                  <NumberInput placeholder="Dakika" value={newScorer.minute} onChange={(v) => setNewScorer({ ...newScorer, minute: v })} min={1} max={90} size="sm" style={{ flex: 1 }} />
                  <Button type="button" size="sm" color="green" onClick={handleAddScorer}>+</Button>
                </Group>
              </Grid.Col>
            </Grid>
          </div>

          <Button type="submit" color="green" fullWidth loading={loading}>
            {loading ? 'Kaydediliyor...' : 'Sonucu Kaydet'}
          </Button>
        </Stack>
      </form>
    </Paper>
  );
};

export default MatchResultForm;
