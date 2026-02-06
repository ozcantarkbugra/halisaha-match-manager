import React, { useState, useEffect } from 'react';
import { Paper, Title, TextInput, Text, Button, Alert, Stack, Grid, Select, Group } from '@mantine/core';
import { matchesAPI } from '../services/api';
import MapPicker from './MapPicker';
import GoogleMapPicker from './GoogleMapPicker';
import GooglePlacesAutocomplete from './GooglePlacesAutocomplete';

const MatchForm = ({ onMatchCreated }) => {
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    location: '',
    locationCoords: { lat: '', lng: '' },
    teamNames: ['Takım 1', 'Takım 2'],
    format: '5v5',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [matchLink, setMatchLink] = useState('');
  const [showMap, setShowMap] = useState(false);

  const handlePlaceSelect = (placeData) => {
    setFormData({
      ...formData,
      location: placeData.location,
      locationCoords: {
        lat: placeData.lat,
        lng: placeData.lng,
      },
    });
    // Konum seçildiğinde haritayı otomatik göster
    if (placeData.lat && placeData.lng) {
      setShowMap(true);
    }
  };
  
  // Koordinatlar geldiğinde haritayı otomatik göster
  useEffect(() => {
    if (formData.locationCoords.lat && formData.locationCoords.lng && !showMap) {
      setShowMap(true);
    }
  }, [formData.locationCoords.lat, formData.locationCoords.lng, showMap]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'lat' || name === 'lng') {
      setFormData({
        ...formData,
        locationCoords: {
          ...formData.locationCoords,
          [name]: parseFloat(value) || '',
        },
      });
    } else if (name === 'team1' || name === 'team2') {
      const newTeamNames = [...formData.teamNames];
      if (name === 'team1') {
        newTeamNames[0] = value;
      } else {
        newTeamNames[1] = value;
      }
      setFormData({ ...formData, teamNames: newTeamNames });
    } else if (name === 'location') {
      setFormData({ ...formData, [name]: value });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData({
            ...formData,
            locationCoords: {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            },
          });
        },
        (error) => {
          alert('Konum alınamadı: ' + error.message);
        }
      );
    } else {
      alert('Tarayıcınız konum özelliğini desteklemiyor.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Koordinat kontrolü
    if (!formData.locationCoords.lat || !formData.locationCoords.lng) {
      setError('Lütfen konum seçin veya haritadan koordinat belirleyin.');
      return;
    }
    
    setLoading(true);

    try {
      const matchData = {
        ...formData,
        locationCoords: {
          lat: parseFloat(formData.locationCoords.lat),
          lng: parseFloat(formData.locationCoords.lng),
        },
        date: new Date(formData.date),
      };

      const response = await matchesAPI.create(matchData);
      const matchId = response.data._id;
      const link = `${window.location.origin}/match/${matchId}`;
      setMatchLink(link);
      
      if (onMatchCreated) {
        onMatchCreated(response.data);
      }

      // Reset form
      setFormData({
        date: '',
        time: '',
        location: '',
        locationCoords: { lat: '', lng: '' },
        teamNames: ['Takım 1', 'Takım 2'],
        format: '5v5',
      });
      setShowMap(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Maç oluşturulamadı');
    } finally {
      setLoading(false);
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(matchLink);
    alert('Link kopyalandı!');
    setTimeout(() => setMatchLink(''), 5000); // Clear success message after 5 seconds
  };

  return (
    <Paper shadow="md" radius="md" p="lg">
      <Title order={2} mb="lg">Yeni Maç Oluştur</Title>

      {error && (
        <Alert color="red" mb="md">{error}</Alert>
      )}

      {matchLink && (
        <Alert color="green" mb="md" title="Maç başarıyla oluşturuldu!">
          <Stack gap="sm">
            <TextInput value={matchLink} readOnly size="sm" />
            <Button size="xs" color="green" onClick={copyLink}>Kopyala</Button>
          </Stack>
        </Alert>
      )}

      <form onSubmit={handleSubmit}>
        <Stack gap="md">
          <Grid>
            <Grid.Col span={6}>
              <TextInput type="date" name="date" label="Tarih *" value={formData.date} onChange={handleChange} required />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput type="time" name="time" label="Saat *" value={formData.time} onChange={handleChange} required />
            </Grid.Col>
          </Grid>

          <div>
            <Text size="sm" fw={500} mb={4}>Konum *</Text>
            <GooglePlacesAutocomplete
              value={formData.location}
              onChange={handleChange}
              onPlaceSelect={handlePlaceSelect}
              placeholder="Halısaha adı veya adres (örn: kadıköy halısaha)"
            />
            <Text size="xs" c="dimmed" mt={4}>
              Konum yazmaya başladığınızda öneriler görünecektir. Bir öneri seçtiğinizde haritada gösterilecektir.
            </Text>

            {formData.locationCoords.lat && formData.locationCoords.lng && (
              <Stack gap="xs" mt="md">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text size="sm" fw={600}>Harita</Text>
                  <Button type="button" variant="subtle" size="xs" onClick={() => setShowMap(!showMap)}>
                    {showMap ? 'Haritayı Gizle' : 'Haritayı Göster'}
                  </Button>
                </div>
                {showMap && (
                  <>
                    {typeof window !== 'undefined' && window.google && window.google.maps ? (
                      <GoogleMapPicker
                        onLocationSelect={(coords) => setFormData({ ...formData, locationCoords: coords })}
                        initialCoords={formData.locationCoords}
                        autoOpen={true}
                        showButton={false}
                      />
                    ) : (
                      <MapPicker
                        onLocationSelect={(coords) => setFormData({ ...formData, locationCoords: coords })}
                        initialCoords={formData.locationCoords}
                        autoOpen={true}
                        showButton={false}
                      />
                    )}
                  </>
                )}
              </Stack>
            )}

            {!formData.locationCoords.lat && !formData.locationCoords.lng && (
              <Group gap="sm" mt="sm">
                <Button type="button" variant="subtle" size="xs" color="blue" onClick={() => setShowMap(true)}>🗺️ Haritadan koordinat seç</Button>
                <Button type="button" variant="subtle" size="xs" color="blue" onClick={handleGetLocation}>📍 Mevcut konumumu kullan</Button>
              </Group>
            )}
          </div>

          <Grid>
            <Grid.Col span={6}>
              <TextInput name="team1" label="Takım 1" value={formData.teamNames[0]} onChange={handleChange} />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput name="team2" label="Takım 2" value={formData.teamNames[1]} onChange={handleChange} />
            </Grid.Col>
          </Grid>

          <Select
            name="format"
            label="Maç Formatı *"
            value={formData.format}
            onChange={(value) => setFormData({ ...formData, format: value })}
            data={[{ value: '5v5', label: '5v5' }, { value: '7v7', label: '7v7' }, { value: '11v11', label: '11v11' }]}
            required
          />

          <Button type="submit" color="green" fullWidth loading={loading}>
            {loading ? 'Oluşturuluyor...' : 'Maç Oluştur'}
          </Button>
        </Stack>
      </form>
    </Paper>
  );
};

export default MatchForm;
