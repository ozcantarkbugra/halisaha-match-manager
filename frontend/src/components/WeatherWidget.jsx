import React, { useEffect, useState } from 'react';
import { Paper, Text, Group } from '@mantine/core';

const WeatherWidget = ({ locationCoords, date }) => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (locationCoords && locationCoords.lat && locationCoords.lng) {
      fetchWeather();
    }
  }, [locationCoords, date]);

  const fetchWeather = async () => {
    try {
      // OpenWeatherMap API kullanarak hava durumu (ücretsiz)
      // Not: Gerçek kullanımda API key gerekir, şimdilik mock data
      const isToday = new Date(date).toDateString() === new Date().toDateString();
      
      if (isToday) {
        // Gerçek API çağrısı için:
        // const response = await fetch(
        //   `https://api.openweathermap.org/data/2.5/weather?lat=${locationCoords.lat}&lon=${locationCoords.lng}&appid=YOUR_API_KEY&units=metric&lang=tr`
        // );
        // const data = await response.json();
        
        // Mock data (gerçek kullanımda API'den gelecek)
        setWeather({
          condition: 'Açık',
          temperature: 18,
          description: 'Güneşli',
          icon: '☀️',
        });
      } else {
        // Gelecek tarih için tahmin
        setWeather({
          condition: 'Parçalı Bulutlu',
          temperature: 16,
          description: 'Hafif rüzgarlı',
          icon: '⛅',
        });
      }
    } catch (error) {
      console.error('Hava durumu alınamadı:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Paper shadow="md" radius="md" p="md">
        <Text size="sm" c="dimmed">Hava durumu yükleniyor...</Text>
      </Paper>
    );
  }

  if (!weather) {
    return null;
  }

  return (
    <Paper shadow="md" radius="md" p="md" style={{ background: 'linear-gradient(135deg, var(--mantine-color-blue-0), var(--mantine-color-blue-1))' }}>
      <Group justify="space-between">
        <div>
          <Text size="sm" c="dimmed" mb={4}>Maç Günü Hava Durumu</Text>
          <Group gap="sm">
            <Text size="xl">{weather.icon}</Text>
            <div>
              <Text size="xl" fw={700}>{weather.temperature}°C</Text>
              <Text size="sm" c="dimmed">{weather.condition}</Text>
            </div>
          </Group>
        </div>
        <Text size="xs" c="dimmed">{weather.description}</Text>
      </Group>
    </Paper>
  );
};

export default WeatherWidget;
