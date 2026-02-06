import React from 'react';
import { Paper, Title, Text, Stack, Box, Group, Badge } from '@mantine/core';

const AttendanceList = ({ coming, notComing, match }) => {
  const team1Players = coming.filter(a => a.team === 1);
  const team2Players = coming.filter(a => a.team === 2);
  const noTeamPlayers = coming.filter(a => !a.team);

  return (
    <Paper shadow="md" radius="md" p="lg">
      <Title order={2} mb="md">Katılımcılar</Title>

      <Box mb="lg">
        <Title order={3} size="h4" c="green.6" mb="sm">
          Gelecekler ({coming.length})
        </Title>
        {coming.length === 0 ? (
          <Text size="sm" c="dimmed">Henüz kimse gelmeyecek olarak işaretlemedi.</Text>
        ) : (
          <Stack gap="md">
            {team1Players.length > 0 && (
              <Box>
                <Text size="sm" fw={600} c="blue.6" mb={4}>
                  {match?.teamNames?.[0] || 'Takım 1'} ({team1Players.length})
                </Text>
                <Stack gap={4}>
                  {team1Players.map((attendance) => (
                    <Group key={attendance._id} justify="space-between" p="sm" bg="blue.0" style={{ borderRadius: 4 }}>
                      <Text size="sm">{attendance.name} {attendance.surname}</Text>
                      {attendance.position && (
                        <Badge size="xs" color="blue" variant="light">{attendance.position}</Badge>
                      )}
                    </Group>
                  ))}
                </Stack>
              </Box>
            )}

            {team2Players.length > 0 && (
              <Box>
                <Text size="sm" fw={600} c="red.6" mb={4}>
                  {match?.teamNames?.[1] || 'Takım 2'} ({team2Players.length})
                </Text>
                <Stack gap={4}>
                  {team2Players.map((attendance) => (
                    <Group key={attendance._id} justify="space-between" p="sm" bg="red.0" style={{ borderRadius: 4 }}>
                      <Text size="sm">{attendance.name} {attendance.surname}</Text>
                      {attendance.position && (
                        <Badge size="xs" color="red" variant="light">{attendance.position}</Badge>
                      )}
                    </Group>
                  ))}
                </Stack>
              </Box>
            )}

            {noTeamPlayers.length > 0 && (
              <Box>
                <Text size="sm" fw={600} c="dimmed" mb={4}>
                  Takım Seçilmemiş ({noTeamPlayers.length})
                </Text>
                <Stack gap={4}>
                  {noTeamPlayers.map((attendance) => (
                    <Group key={attendance._id} justify="space-between" p="sm" bg="gray.0" style={{ borderRadius: 4 }}>
                      <Text size="sm">{attendance.name} {attendance.surname}</Text>
                      {attendance.position && (
                        <Badge size="xs" color="gray" variant="light">{attendance.position}</Badge>
                      )}
                    </Group>
                  ))}
                </Stack>
              </Box>
            )}
          </Stack>
        )}
      </Box>

      <Box>
        <Title order={3} size="h4" c="red.6" mb="sm">
          Gelemeyecekler ({notComing.length})
        </Title>
        {notComing.length === 0 ? (
          <Text size="sm" c="dimmed">Henüz kimse gelemeyecek olarak işaretlemedi.</Text>
        ) : (
          <Stack gap="xs">
            {notComing.map((attendance) => (
              <Group key={attendance._id} justify="space-between" p="sm" bg="red.0" style={{ borderRadius: 4 }}>
                <Text size="sm">{attendance.name} {attendance.surname}</Text>
              </Group>
            ))}
          </Stack>
        )}
      </Box>
    </Paper>
  );
};

export default AttendanceList;
