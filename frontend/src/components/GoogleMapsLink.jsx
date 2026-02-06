import React from 'react';
import { Button } from '@mantine/core';

const GoogleMapsLink = ({ location, coords }) => {
  const handleClick = () => {
    if (coords && coords.lat && coords.lng) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${coords.lat},${coords.lng}`;
      window.open(url, '_blank');
    }
  };

  return (
    <Button variant="subtle" color="blue" size="compact-md" onClick={handleClick}>
      📍 {location} <span style={{ fontSize: 12, opacity: 0.9 }}>(Tarif al)</span>
    </Button>
  );
};

export default GoogleMapsLink;
