import React, { useState, useEffect } from 'react';
import { matchesAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Box, Title, Text, Paper, Group, Grid, Stack, Button } from '@mantine/core';

const Calendar = () => {
  const [matches, setMatches] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async () => {
    try {
      const response = await matchesAPI.getAll();
      setMatches(response.data);
    } catch (error) {
      console.error('Maçlar yüklenemedi:', error);
    }
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Önceki ayın son günleri
    const prevMonth = new Date(year, month - 1, 0);
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevMonth.getDate() - i),
        isCurrentMonth: false,
      });
    }

    // Bu ayın günleri
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        date: new Date(year, month, i),
        isCurrentMonth: true,
      });
    }

    // Sonraki ayın ilk günleri (takvimi tamamlamak için)
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false,
      });
    }

    return days;
  };

  const getMatchesForDate = (date) => {
    return matches.filter(match => {
      const matchDate = new Date(match.date);
      return (
        matchDate.getDate() === date.getDate() &&
        matchDate.getMonth() === date.getMonth() &&
        matchDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const days = getDaysInMonth(currentMonth);
  const monthNames = [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
  ];

  return (
    <Box style={{ minHeight: '100vh', padding: 32 }}>
      <Box maw={1152} mx="auto">
        <Title order={1} size="h2" c="white" mb="xl">📅 Maç Takvimi</Title>

        <Paper shadow="md" radius="md" p="lg">
          <Group justify="space-between" mb="lg">
            <Button variant="light" color="gray" onClick={prevMonth}>← Önceki</Button>
            <Title order={2}>{monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}</Title>
            <Button variant="light" color="gray" onClick={nextMonth}>Sonraki →</Button>
          </Group>

          <Grid gutter="xs" mb="xs">
            {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map(day => (
              <Grid.Col key={day} span={1}>
                <Text size="sm" fw={600} c="dimmed" ta="center" py="sm">{day}</Text>
              </Grid.Col>
            ))}
          </Grid>

          <Grid gutter="xs">
            {days.map((day, index) => {
              const dayMatches = getMatchesForDate(day.date);
              const isToday =
                day.date.getDate() === new Date().getDate() &&
                day.date.getMonth() === new Date().getMonth() &&
                day.date.getFullYear() === new Date().getFullYear();

              return (
                <Grid.Col key={index} span={1}>
                  <Paper
                    p="xs"
                    radius="md"
                    style={{
                      minHeight: 96,
                      cursor: 'pointer',
                      backgroundColor: !day.isCurrentMonth ? 'var(--mantine-color-gray-1)' : isToday ? 'var(--mantine-color-green-0)' : 'var(--mantine-color-white)',
                      border: isToday ? '2px solid var(--mantine-color-green-5)' : '1px solid var(--mantine-color-gray-2)',
                      color: !day.isCurrentMonth ? 'var(--mantine-color-gray-5)' : undefined,
                    }}
                    onClick={() => setSelectedDate(day.date)}
                  >
                    <Text size="sm" fw={600} c={isToday ? 'green.7' : undefined} mb={4}>{day.date.getDate()}</Text>
                    <Stack gap={4}>
                      {dayMatches.slice(0, 2).map(match => (
                        <Box
                          key={match._id}
                          component="div"
                          onClick={(e) => { e.stopPropagation(); navigate('/match/' + match._id); }}
                          style={{ fontSize: 11, padding: 4, backgroundColor: 'var(--mantine-color-blue-0)', color: 'var(--mantine-color-blue-8)', borderRadius: 4, cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis' }}
                        >
                          {match.time} - {match.location}
                        </Box>
                      ))}
                      {dayMatches.length > 2 && (
                        <Text size="xs" c="dimmed">+{dayMatches.length - 2} daha</Text>
                      )}
                    </Stack>
                  </Paper>
                </Grid.Col>
              );
            })}
          </Grid>

          {selectedDate && (
            <Paper mt="lg" p="md" bg="gray.0" radius="md">
              <Title order={3} mb="sm">
                {selectedDate.toLocaleDateString('tr-TR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </Title>
              {getMatchesForDate(selectedDate).length === 0 ? (
                <Text c="dimmed">Bu tarihte maç yok.</Text>
              ) : (
                <Stack gap="sm">
                  {getMatchesForDate(selectedDate).map(match => (
                    <Paper key={match._id} p="md" radius="md" shadow="sm" style={{ cursor: 'pointer' }} onClick={() => navigate('/match/' + match._id)}>
                      <Text fw={600}>{match.time} - {match.location}</Text>
                      <Text size="sm" c="dimmed">{match.format}</Text>
                    </Paper>
                  ))}
                </Stack>
              )}
            </Paper>
          )}
        </Paper>
      </Box>
    </Box>
  );
};

export default Calendar;
