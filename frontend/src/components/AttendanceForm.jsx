import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Paper, Title, Text, TextInput, Button, Alert, Stack, Grid, Group, Radio } from '@mantine/core';
import { attendanceAPI, authAPI } from '../services/api';
import PositionSelector from './PositionSelector';

const AttendanceForm = ({ matchId, match, onUpdate, currentUser }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    surname: '',
    status: '',
    position: '',
    team: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState(null);

  // currentUser prop'u varsa onu kullan, gereksiz API çağrısı yapma
  useEffect(() => {
    if (currentUser) {
      setLoggedInUser(currentUser);
      if (currentUser.name && currentUser.surname) {
        setFormData(prev => ({
          ...prev,
          name: currentUser.name,
          surname: currentUser.surname,
        }));
      }
    } else {
      // currentUser yoksa localStorage'dan token kontrolü yap
      const token = localStorage.getItem('token');
      if (token) {
        // Sadece token varsa ve currentUser yoksa API çağrısı yap
        authAPI.getMe()
          .then(response => {
            setLoggedInUser(response.data);
            if (response.data.name && response.data.surname) {
              setFormData(prev => ({
                ...prev,
                name: response.data.name,
                surname: response.data.surname,
              }));
            }
          })
          .catch(error => {
            console.error('Kullanıcı bilgileri yüklenemedi:', error);
          });
      }
    }
  }, [currentUser]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Reset position and team if status changes to not_coming
    if (name === 'status' && value === 'not_coming') {
      setFormData((prev) => ({ ...prev, position: '', team: '' }));
    }
    
    // Login kontrolü kaldırıldı - herkes takım ve mevki seçebilir
  };

  const handlePositionSelect = (position) => {
    setFormData({ ...formData, position });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // Calculate position on field based on position type
      let positionOnField = null;
      if (formData.status === 'coming' && formData.position) {
        positionOnField = getPositionCoordinates(formData.position);
      }

      await attendanceAPI.create({
        matchId,
        name: formData.name,
        surname: formData.surname,
        status: formData.status,
        position: formData.status === 'coming' ? formData.position : null,
        team: formData.status === 'coming' && formData.team ? parseInt(formData.team) : null,
        positionOnField,
      });

      setSuccess('Katılım durumunuz kaydedildi!');
      
      const userData = {
        name: formData.name,
        surname: formData.surname,
      };

      setFormData({
        name: '',
        surname: '',
        status: '',
        position: '',
        team: '',
      });

      if (onUpdate) {
        onUpdate(userData);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Kayıt başarısız');
    } finally {
      setLoading(false);
    }
  };

  const getPositionCoordinates = (position) => {
    // These will be calculated relative to the field dimensions
    // The FootballField component will handle the actual positioning
    const positions = {
      GK: { x: 50, y: 5 }, // Goalkeeper at bottom center
      DEF: { x: 50, y: 25 }, // Defense in lower third
      MID: { x: 50, y: 50 }, // Midfield in center
      FWD: { x: 50, y: 75 }, // Forward in upper third
    };
    return positions[position] || { x: 50, y: 50 };
  };

  return (
    <Paper shadow="md" radius="md" p="lg" mb="lg">
      <Group justify="space-between" mb="md">
        <Title order={2}>Katılım Bildir</Title>
        {loggedInUser && (
          <Text size="sm" c="dimmed">Hoş geldin, {loggedInUser.name} {loggedInUser.surname}</Text>
        )}
      </Group>

      {error && <Alert color="red" mb="md">{error}</Alert>}
      {success && <Alert color="green" mb="md">{success}</Alert>}

      <form onSubmit={handleSubmit}>
        <Stack gap="md">
          <Grid>
            <Grid.Col span={6}>
              <TextInput name="name" label="Ad *" value={formData.name} onChange={handleChange} required />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput name="surname" label="Soyad *" value={formData.surname} onChange={handleChange} required />
            </Grid.Col>
          </Grid>

          <Radio.Group name="status" label="Durum *" value={formData.status} onChange={(value) => setFormData({ ...formData, status: value })} required>
            <Group mt="xs">
              <Radio value="coming" label="Geleceğim" color="green" />
              <Radio value="not_coming" label="Gelemeyeceğim" color="red" />
            </Group>
          </Radio.Group>

          {formData.status === 'coming' && (
            <>
              <div>
                <Text size="sm" fw={500} mb="xs">Takım Seç *</Text>
                <Grid>
                  {match?.teamNames?.map((teamName, index) => (
                    <Grid.Col key={index} span={6}>
                      <Button
                        type="button"
                        variant={formData.team === (index + 1).toString() ? 'filled' : 'light'}
                        color="green"
                        fullWidth
                        style={{ height: 'auto', padding: 16 }}
                        onClick={() => setFormData({ ...formData, team: (index + 1).toString() })}
                      >
                        <Stack gap={2} align="center">
                          <Text fw={600}>{teamName}</Text>
                          <Text size="xs" opacity={0.9}>Takım {index + 1}</Text>
                        </Stack>
                      </Button>
                    </Grid.Col>
                  ))}
                </Grid>
              </div>

              <div>
                <Text size="sm" fw={500} mb="xs">Mevki Seç *</Text>
                <PositionSelector selectedPosition={formData.position} onSelect={handlePositionSelect} />
              </div>
            </>
          )}

          <Button type="submit" color="green" fullWidth loading={loading}>
            {loading ? 'Kaydediliyor...' : 'Kaydet'}
          </Button>
        </Stack>
      </form>
    </Paper>
  );
};

export default AttendanceForm;
