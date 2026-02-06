import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { matchesAPI, attendanceAPI } from '../services/api';
import { Box, Title, Text, Paper, Button, Group, Grid } from '@mantine/core';
import MatchView from '../components/MatchView';
import AttendanceForm from '../components/AttendanceForm';
import AttendanceList from '../components/AttendanceList';
import FootballField from '../components/FootballField';
import MatchResultForm from '../components/MatchResultForm';
import QRCodeGenerator from '../components/QRCodeGenerator';
import Chat from '../components/Chat';
import PhotoGallery from '../components/PhotoGallery';
import PaymentTracker from '../components/PaymentTracker';

const MatchPage = () => {
  const { matchId } = useParams();
  const [match, setMatch] = useState(null);
  const [attendances, setAttendances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    loadMatch();
    loadAttendances();
  }, [matchId]);

  const loadMatch = async () => {
    try {
      setError('');
      const response = await matchesAPI.getById(matchId);
      if (response && response.data) {
        setMatch(response.data);
      } else {
        setError('Maç bulunamadı: Geçersiz yanıt');
      }
    } catch (err) {
      console.error('Maç yükleme hatası:', err);
      let errorMessage = 'Maç bulunamadı';
      if (err.response) {
        errorMessage = err.response.data?.message || 'Sunucu hatası: ' + err.response.status;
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

  const loadAttendances = async () => {
    try {
      const response = await attendanceAPI.getByMatchId(matchId);
      setAttendances(response.data);
    } catch (err) {
      console.error('Katılımcılar yüklenemedi:', err);
    }
  };

  const handleAttendanceUpdate = (attendanceData) => {
    if (attendanceData) {
      setCurrentUser({ name: attendanceData.name, surname: attendanceData.surname });
    }
    loadAttendances();
  };

  const handleResultSaved = () => {
    loadMatch();
  };

  if (loading) {
    return (
      <Box style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Text size="xl" c="white">Yükleniyor...</Text>
      </Box>
    );
  }

  if (error || (!loading && !match)) {
    return (
      <Box style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
        <Paper shadow="lg" radius="md" p="xl" maw={400} style={{ textAlign: 'center' }}>
          <Title order={2} c="red" mb="md">Hata</Title>
          <Text c="dimmed" mb="md">{error || 'Maç bulunamadı'}</Text>
          <Text size="sm" c="dimmed" mb="md">Match ID: {matchId}</Text>
          <Text size="xs" c="dimmed" mb="md">API URL: {process.env.REACT_APP_API_URL || 'http://localhost:5002/api'}</Text>
          <Group justify="center" gap="sm">
            <Button color="green" onClick={() => window.location.reload()}>Sayfayı Yenile</Button>
            <Button color="blue" onClick={() => window.location.href = '/'}>Ana Sayfaya Dön</Button>
          </Group>
        </Paper>
      </Box>
    );
  }

  const comingAttendances = attendances.filter((a) => a.status === 'coming');
  const notComingAttendances = attendances.filter((a) => a.status === 'not_coming');

  return (
    <Box style={{ minHeight: '100vh', padding: 32 }}>
      <Box maw={1152} mx="auto">
        <MatchView match={match} />

        <Grid>
          <Grid.Col span={{ base: 12, lg: 8 }}>
            <MatchResultForm match={match} onResultSaved={handleResultSaved} />
            <AttendanceForm
              matchId={matchId}
              match={match}
              onUpdate={handleAttendanceUpdate}
              currentUser={currentUser}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, lg: 4 }}>
            <QRCodeGenerator matchId={matchId} />
            <Box mt="lg">
              <AttendanceList
                coming={comingAttendances}
                notComing={notComingAttendances}
                match={match}
              />
            </Box>
          </Grid.Col>
        </Grid>

        <Box mt="lg">
          <FootballField
            matchFormat={match.format}
            attendances={comingAttendances}
            match={match}
            onUpdate={handleAttendanceUpdate}
          />
        </Box>

        <Box mt="lg">
          <PaymentTracker matchId={matchId} currentUser={currentUser} />
        </Box>

        <Box mt="lg">
          <Chat matchId={matchId} currentUser={currentUser} />
        </Box>

        <Box mt="lg">
          <PhotoGallery matchId={matchId} currentUser={currentUser} />
        </Box>
      </Box>
    </Box>
  );
};

export default MatchPage;
