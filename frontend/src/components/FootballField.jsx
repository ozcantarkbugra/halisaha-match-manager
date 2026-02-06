import React, { useState, useEffect, useMemo } from 'react';
import { Paper, Title, Text, Box, Group, Badge } from '@mantine/core';

const FootballField = ({ matchFormat, attendances, match, onUpdate }) => {
  // Her takım için ayrı formasyon
  const [team1Formation, setTeam1Formation] = useState('balanced');
  const [team2Formation, setTeam2Formation] = useState('balanced');
  
  // Format'a göre oyuncu sayısı
  const getPlayerCount = () => {
    if (matchFormat === '7v7') return 7;
    if (matchFormat === '11v11') return 11;
    return 5; // 5v5 default
  };

  const playerCount = getPlayerCount();
  
  // Format'a göre mevcut formasyonlar
  const getAvailableFormations = () => {
    if (playerCount === 7) {
      return {
        '3-2-1': '3-2-1',
        '3-1-2': '3-1-2',
        '2-3-1': '2-3-1',
        '2-2-2': '2-2-2',
      };
    } else if (playerCount === 11) {
      return {
        '4-4-2': '4-4-2',
        '4-3-3': '4-3-3',
        '4-2-3-1': '4-2-3-1',
        '3-5-2': '3-5-2',
        '4-5-1': '4-5-1',
      };
    } else {
      // 5v5 için (GK dahil 5 oyuncu = 4 saha oyuncusu)
      return {
        '2-1-1': '2-1-1',
        '1-2-1': '1-2-1',
        '2-2': '2-2',
        '1-1-2': '1-1-2',
      };
    }
  };

  const availableFormations = useMemo(() => getAvailableFormations(), [playerCount]);
  
  // İlk formasyonu varsayılan olarak ayarla (sadece playerCount değiştiğinde)
  useEffect(() => {
    const formations = Object.keys(availableFormations);
    if (formations.length > 0) {
      // Mevcut formasyon geçersizse varsayılan formasyonu ayarla
      const currentTeam1Formation = team1Formation;
      const currentTeam2Formation = team2Formation;
      
      if (!availableFormations[currentTeam1Formation]) {
        setTeam1Formation(formations[0]);
      }
      if (!availableFormations[currentTeam2Formation]) {
        setTeam2Formation(formations[0]);
      }
    }
  }, [playerCount, availableFormations]);

  // Görsel boyutları: 350x500
  // Her takım için ayrı görsel kullanacağız
  const imageWidth = 350;
  const imageHeight = 500;
  const imageScale = 1.5; // 1.5x büyüt
  const singleFieldWidth = imageWidth * imageScale; // 525
  const singleFieldHeight = imageHeight * imageScale; // 750
  const fieldWidth = singleFieldWidth * 2; // İki saha yan yana: 1050
  const fieldHeight = singleFieldHeight; // 750
  const centerY = singleFieldHeight / 2; // 375

  // Formasyon string'ini parse et (örn: "4-4-2" -> [4, 4, 2])
  const parseFormation = (formationStr) => {
    return formationStr.split('-').map(Number);
  };

  // Formasyona göre pozisyonları hesapla
  // Görsel boyutları: 350x500, scale 1.5x ile: 525x750
  // Görseldeki gerçek koordinatlara göre ayarlanmış pozisyonlar
  const getFormationPositions = (formation, team, fieldSide) => {
    const formationArray = parseFormation(formation);
    const positions = [];
    
    // Her görsel için merkez noktası
    const fieldCenterX = singleFieldWidth / 2; // 262.5
    
    // Görseldeki gerçek koordinatlar (350x500 görseline göre, scale ile çarpılacak)
    // Kale alt kenarda: y ~450-480 (görselde), scale ile: y ~675-720
    // Ceza sahası: y ~380-450 (görselde), scale ile: y ~570-675
    // Orta çizgi: y ~250 (görselde), scale ile: y ~375
    
    // Kaleci pozisyonu - Kale çizgisinde, tam ortada
    // Görselde kale alt kenarda, y ~470 civarı
    const gkY = singleFieldHeight - (30 * imageScale); // ~705
    positions.push({
      position: 'GK',
      x: fieldCenterX,
      y: gkY,
      index: 0,
    });

    // Defans pozisyonları - Ceza sahası önünde
    // Görselde y ~400-420 civarı
    let defY = singleFieldHeight - (100 * imageScale); // ~600
    let positionIndex = 1;

    // Defans
    if (formationArray.length >= 1) {
      const defCount = formationArray[0];
      // Saha genişliğinin %70'ini kullan, kenarlardan %15 boşluk
      const usableWidth = singleFieldWidth * 0.7; // ~367.5
      const spacing = usableWidth / (defCount + 1);
      const startX = fieldCenterX - (usableWidth / 2);
      
      for (let i = 0; i < defCount; i++) {
        positions.push({
          position: 'DEF',
          x: startX + spacing * (i + 1),
          y: defY,
          index: positionIndex++,
        });
      }
      // Orta saha için yukarı çık
      defY -= 120 * imageScale; // ~420
    }

    // Orta saha pozisyonları - Saha ortasında
    // Görselde y ~250-300 civarı
    let midY = defY;
    if (formationArray.length >= 2) {
      const midCount = formationArray[1];
      const usableWidth = singleFieldWidth * 0.7;
      const spacing = usableWidth / (midCount + 1);
      const startX = fieldCenterX - (usableWidth / 2);
      
      for (let i = 0; i < midCount; i++) {
        positions.push({
          position: 'MID',
          x: startX + spacing * (i + 1),
          y: midY,
          index: positionIndex++,
        });
      }
      // Forvet için yukarı çık
      midY -= 120 * imageScale; // ~240
    }

    // Forvet pozisyonları - Rakip ceza sahası önünde
    // Görselde y ~150-200 civarı
    if (formationArray.length >= 3) {
      const fwdCount = formationArray[2];
      const usableWidth = singleFieldWidth * 0.7;
      const spacing = usableWidth / (fwdCount + 1);
      const startX = fieldCenterX - (usableWidth / 2);
      
      for (let i = 0; i < fwdCount; i++) {
        positions.push({
          position: 'FWD',
          x: startX + spacing * (i + 1),
          y: midY,
          index: positionIndex++,
        });
      }
    }

    return positions;
  };

  // Takımlara göre oyuncuları ayır
  const team1Players = attendances.filter(a => a.team === 1 && a.status === 'coming');
  const team2Players = attendances.filter(a => a.team === 2 && a.status === 'coming');

  // Takım 1 pozisyonları
  const team1Positions = getFormationPositions(team1Formation, 1, 'left');
  // Takım 2 pozisyonları
  const team2Positions = getFormationPositions(team2Formation, 2, 'right');

  // Oyuncuları pozisyonlara yerleştir - Tüm pozisyonları göster, boş olanları boş yuvarlak olarak
  const assignPlayersToPositions = (players, positions) => {
    const assigned = [];
    const positionGroups = {
      GK: [],
      DEF: [],
      MID: [],
      FWD: [],
    };
    const positionCounters = {
      GK: 0,
      DEF: 0,
      MID: 0,
      FWD: 0,
    };

    // Oyuncuları pozisyonlarına göre grupla
    players.forEach(player => {
      if (player.position && positionGroups[player.position]) {
        positionGroups[player.position].push(player);
      }
    });

    // Tüm pozisyonları göster, boş olanları boş yuvarlak olarak
    positions.forEach((pos) => {
      const playersInPos = positionGroups[pos.position] || [];
      const counter = positionCounters[pos.position];
      const player = playersInPos[counter] || null;
      
      // Pozisyon sayacını artır
      positionCounters[pos.position]++;
      
      if (player) {
        // Oyuncu varsa oyuncu bilgilerini ekle
        assigned.push({
          ...player,
          fieldPosition: pos,
          isEmpty: false,
        });
      } else {
        // Oyuncu yoksa boş pozisyon ekle
        assigned.push({
          fieldPosition: pos,
          isEmpty: true,
          position: pos.position,
        });
      }
    });

    return assigned;
  };

  const team1Assigned = assignPlayersToPositions(team1Players, team1Positions);
  const team2Assigned = assignPlayersToPositions(team2Players, team2Positions);

  return (
    <Paper shadow="md" radius="md" p="lg">
      <Box mb="lg">
        <Title order={2} mb="md">Futbol Sahası</Title>

        <Paper mb="md" p="md" bg="blue.0" radius="md">
          <Title order={3} size="h4" c="blue.8" mb="sm">{match?.teamNames?.[0] || 'Takım 1'} - Dizilim</Title>
          <Group gap="xs" wrap="wrap">
            {Object.entries(availableFormations).map(([key, label]) => (
              <Box
                key={key}
                component="button"
                type="button"
                onClick={() => setTeam1Formation(key)}
                style={{
                  padding: '8px 16px',
                  borderRadius: 4,
                  fontSize: 14,
                  fontWeight: 500,
                  border: team1Formation === key ? 'none' : '2px solid var(--mantine-color-blue-4)',
                  backgroundColor: team1Formation === key ? 'var(--mantine-color-blue-6)' : 'white',
                  color: team1Formation === key ? 'white' : 'var(--mantine-color-blue-6)',
                  cursor: 'pointer',
                }}
              >
                {label}
              </Box>
            ))}
          </Group>
        </Paper>

        <Paper mb="md" p="md" bg="red.0" radius="md">
          <Title order={3} size="h4" c="red.8" mb="sm">{match?.teamNames?.[1] || 'Takım 2'} - Dizilim</Title>
          <Group gap="xs" wrap="wrap">
            {Object.entries(availableFormations).map(([key, label]) => (
              <Box
                key={key}
                component="button"
                type="button"
                onClick={() => setTeam2Formation(key)}
                style={{
                  padding: '8px 16px',
                  borderRadius: 4,
                  fontSize: 14,
                  fontWeight: 500,
                  border: team2Formation === key ? 'none' : '2px solid var(--mantine-color-red-4)',
                  backgroundColor: team2Formation === key ? 'var(--mantine-color-red-6)' : 'white',
                  color: team2Formation === key ? 'white' : 'var(--mantine-color-red-6)',
                  cursor: 'pointer',
                }}
              >
                {label}
              </Box>
            ))}
          </Group>
        </Paper>
      </Box>

      <Group justify="center" gap="md" wrap="nowrap" style={{ overflowX: 'auto' }}>
        <Box style={{ position: 'relative', width: singleFieldWidth, height: singleFieldHeight }}>
          <Box mb="xs" style={{ textAlign: 'center' }}>
            <Title order={3} size="h4" c="blue.8">{match?.teamNames?.[0] || 'Takım 1'}</Title>
            <Text size="sm" c="dimmed">Dizilim: {team1Formation}</Text>
          </Box>

          <img
            src="/field-background.png"
            alt={(match?.teamNames?.[0] || 'Takım 1') + ' Halı Sahası'}
            style={{ width: singleFieldWidth, height: singleFieldHeight, objectFit: 'contain', border: '2px solid var(--mantine-color-blue-5)', borderRadius: 8 }}
          />

          <svg
            width={singleFieldWidth}
            height={singleFieldHeight}
            viewBox={`0 0 ${singleFieldWidth} ${singleFieldHeight}`}
            style={{ position: 'absolute', top: 0, left: 0 }}
            preserveAspectRatio="xMidYMid meet"
            style={{ pointerEvents: 'none' }}
          >
            {team1Assigned.map((item, index) => {
              const pos = item.fieldPosition;
              const isEmpty = item.isEmpty;
              const key = item._id || `team1-pos-${index}`;
              
              return (
                <g key={key}>
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r="22"
                    fill={isEmpty ? "transparent" : "#1e40af"}
                    stroke="#ffffff"
                    strokeWidth="3"
                    strokeDasharray={isEmpty ? "5,5" : "0"}
                    opacity={isEmpty ? 0.5 : 1}
                  />
                  {!isEmpty && item.name && item.surname && (
                    <>
                      <text
                        x={pos.x}
                        y={pos.y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#ffffff"
                        fontSize="11"
                        fontWeight="bold"
                      >
                        {`${item.name?.[0] || ''}${item.surname?.[0] || ''}`.toUpperCase()}
                      </text>
                      <text
                        x={pos.x}
                        y={pos.y + 38}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="9"
                        fontWeight="500"
                      >
                        {item.position}
                      </text>
                    </>
                  )}
                  {isEmpty && (
                    <text
                      x={pos.x}
                      y={pos.y + 38}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="9"
                      fontWeight="500"
                      opacity="0.7"
                    >
                      {item.position}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </Box>

        <Box style={{ position: 'relative', width: singleFieldWidth, height: singleFieldHeight }}>
          <Box mb="xs" style={{ textAlign: 'center' }}>
            <Title order={3} size="h4" c="red.8">{match?.teamNames?.[1] || 'Takım 2'}</Title>
            <Text size="sm" c="dimmed">Dizilim: {team2Formation}</Text>
          </Box>

          <img
            src="/field-background.png"
            alt={(match?.teamNames?.[1] || 'Takım 2') + ' Halı Sahası'}
            style={{
              width: singleFieldWidth,
              height: singleFieldHeight,
              objectFit: 'contain',
              border: '2px solid var(--mantine-color-red-5)',
              borderRadius: 8,
              transform: 'scaleY(-1)',
            }}
          />

          <svg
            width={singleFieldWidth}
            height={singleFieldHeight}
            viewBox={`0 0 ${singleFieldWidth} ${singleFieldHeight}`}
            style={{ position: 'absolute', top: 0, left: 0 }}
            preserveAspectRatio="xMidYMid meet"
            style={{ pointerEvents: 'none', transform: 'scaleY(-1)' }}
          >
            {team2Assigned.map((item, index) => {
              const pos = item.fieldPosition;
              const isEmpty = item.isEmpty;
              // SVG scaleY(-1) ile ters çevrildiği için y pozisyonu normal kullanılmalı
              // Çünkü SVG zaten ters çevrildi, görsel de ters çevrildi, ikisi birbirini dengeliyor
              const key = item._id || `team2-pos-${index}`;
              
              return (
                <g key={key}>
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r="22"
                    fill={isEmpty ? "transparent" : "#dc2626"}
                    stroke="#ffffff"
                    strokeWidth="3"
                    strokeDasharray={isEmpty ? "5,5" : "0"}
                    opacity={isEmpty ? 0.5 : 1}
                  />
                  {!isEmpty && item.name && item.surname && (
                    <>
                      <text
                        x={pos.x}
                        y={pos.y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#ffffff"
                        fontSize="11"
                        fontWeight="bold"
                      >
                        {`${item.name?.[0] || ''}${item.surname?.[0] || ''}`.toUpperCase()}
                      </text>
                      <text
                        x={pos.x}
                        y={pos.y + 38}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="9"
                        fontWeight="500"
                      >
                        {item.position}
                      </text>
                    </>
                  )}
                  {isEmpty && (
                    <text
                      x={pos.x}
                      y={pos.y + 38}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="9"
                      fontWeight="500"
                      opacity="0.7"
                    >
                      {item.position}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </Box>
      </Group>

      <Group mt="lg" gap="md" wrap="wrap" grow>
        <Paper p="md" bg="blue.0" radius="md" style={{ flex: 1 }}>
          <Title order={3} size="h4" c="blue.8" mb="xs">{match?.teamNames?.[0] || 'Takım 1'} - {team1Players.length} Oyuncu</Title>
          <Group gap="xs" wrap="wrap">
            {['GK', 'DEF', 'MID', 'FWD'].map(pos => {
              const count = team1Players.filter(p => p.position === pos).length;
              return count > 0 ? <Badge key={pos} color="blue" size="sm">{pos}: {count}</Badge> : null;
            })}
          </Group>
        </Paper>
        <Paper p="md" bg="red.0" radius="md" style={{ flex: 1 }}>
          <Title order={3} size="h4" c="red.8" mb="xs">{match?.teamNames?.[1] || 'Takım 2'} - {team2Players.length} Oyuncu</Title>
          <Group gap="xs" wrap="wrap">
            {['GK', 'DEF', 'MID', 'FWD'].map(pos => {
              const count = team2Players.filter(p => p.position === pos).length;
              return count > 0 ? <Badge key={pos} color="red" size="sm">{pos}: {count}</Badge> : null;
            })}
          </Group>
        </Paper>
      </Group>
    </Paper>
  );
};

export default FootballField;
