import React from 'react';
import { Grid, Button, Stack, Text } from '@mantine/core';

const PositionSelector = ({ selectedPosition, onSelect }) => {
  const positions = [
    { value: 'GK', label: 'Kaleci', icon: '🥅' },
    { value: 'DEF', label: 'Defans', icon: '🛡️' },
    { value: 'MID', label: 'Orta Saha', icon: '⚡' },
    { value: 'FWD', label: 'Forvet', icon: '⚽' },
  ];

  return (
    <Grid>
      {positions.map((position) => (
        <Grid.Col key={position.value} span={6}>
          <Button
            type="button"
            variant={selectedPosition === position.value ? 'filled' : 'light'}
            color="green"
            fullWidth
            style={{ height: 'auto', padding: 16 }}
            onClick={() => onSelect(position.value)}
          >
            <Stack gap={2} align="center">
              <Text size="xl">{position.icon}</Text>
              <Text fw={600}>{position.label}</Text>
              <Text size="xs" opacity={0.8}>{position.value}</Text>
            </Stack>
          </Button>
        </Grid.Col>
      ))}
    </Grid>
  );
};

export default PositionSelector;
