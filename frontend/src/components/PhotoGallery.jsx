import React, { useState, useEffect } from 'react';
import { Paper, Title, Text, TextInput, Button, Stack, Grid, Box } from '@mantine/core';
import { photosAPI } from '../services/api';

const PhotoGallery = ({ matchId, currentUser }) => {
  const [photos, setPhotos] = useState([]);
  const [photoUrl, setPhotoUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPhotos();
  }, [matchId]);

  const loadPhotos = async () => {
    try {
      const response = await photosAPI.getByMatchId(matchId);
      setPhotos(response.data);
    } catch (error) {
      console.error('Fotoğraflar yüklenemedi:', error);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!photoUrl.trim()) return;

    setLoading(true);
    try {
      await photosAPI.upload(matchId, {
        url: photoUrl,
        uploadedBy: currentUser,
        caption,
      });
      setPhotoUrl('');
      setCaption('');
      loadPhotos();
    } catch (error) {
      console.error('Fotoğraf yüklenemedi:', error);
      alert('Fotoğraf yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper shadow="md" radius="md" p="lg">
      <Title order={2} mb="md">📸 Fotoğraf Galerisi</Title>

      {currentUser && (
        <Paper component="form" onSubmit={handleUpload} mb="md" p="md" bg="gray.0" radius="md">
          <Stack gap="sm">
            <TextInput type="url" placeholder="Fotoğraf URL'si (örn: imgur, cloudinary)" value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} required />
            <TextInput placeholder="Açıklama (opsiyonel)" maxLength={500} value={caption} onChange={(e) => setCaption(e.target.value)} />
            <Button type="submit" color="green" disabled={loading}>{loading ? 'Yükleniyor...' : 'Fotoğraf Ekle'}</Button>
          </Stack>
        </Paper>
      )}

      {photos.length === 0 ? (
        <Text c="dimmed" ta="center" py="xl">Henüz fotoğraf yüklenmemiş.</Text>
      ) : (
        <Grid>
          {photos.map((photo) => (
            <Grid.Col key={photo._id} span={{ base: 6, md: 4, lg: 2 }}>
              <Box>
                <Box component="img" src={photo.url} alt={photo.caption || 'Maç fotoğrafı'} style={{ width: '100%', height: 192, objectFit: 'cover', borderRadius: 4 }} onError={(e) => { e.target.src = 'https://via.placeholder.com/300x200?text=Fotoğraf+Yüklenemedi'; }} />
                {photo.caption && <Text size="xs" c="dimmed" mt={4}>{photo.caption}</Text>}
                <Text size="xs" c="dimmed">{photo.uploadedBy?.name} {photo.uploadedBy?.surname}</Text>
              </Box>
            </Grid.Col>
          ))}
        </Grid>
      )}
    </Paper>
  );
};

export default PhotoGallery;
