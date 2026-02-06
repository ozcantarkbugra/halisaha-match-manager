import React, { useState } from 'react';
import { Paper, Title, Text, Button, Group } from '@mantine/core';

const NotificationScheduler = ({ matchId }) => {
  const [reminderHours, setReminderHours] = useState([24, 1]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const handleSchedule = async () => {
    setLoading(true);
    setSuccess('');
    try {
      setSuccess('Bildirimler planlandı!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Bildirim planlanamadı:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper shadow="md" radius="md" p="md" mb="md">
      <Title order={3} size="h4" mb="xs">Hatırlatma Bildirimleri</Title>
      <Text size="sm" c="dimmed" mb="sm">Maçtan önce katılımcılara otomatik hatırlatma gönder</Text>
      <Group gap="xs">
        {[24, 12, 6, 1].map((hours) => (
          <Button
            key={hours}
            type="button"
            variant={reminderHours.includes(hours) ? 'filled' : 'light'}
            color="green"
            size="compact-sm"
            onClick={() => {
              if (reminderHours.includes(hours)) {
                setReminderHours(reminderHours.filter(h => h !== hours));
              } else {
                setReminderHours([...reminderHours, hours].sort((a, b) => b - a));
              }
            }}
          >
            {hours} saat
          </Button>
        ))}
      </Group>
      {success && <Text size="sm" c="green.6" mt="sm">{success}</Text>}
      <Button fullWidth color="blue" mt="md" loading={loading} disabled={reminderHours.length === 0} onClick={handleSchedule}>
        {loading ? 'Planlanıyor...' : 'Bildirimleri Planla'}
      </Button>
    </Paper>
  );
};

export default NotificationScheduler;
