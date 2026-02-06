import React from 'react';
import { Paper, Title, Text, Stack, Group, Button } from '@mantine/core';
import { QRCodeSVG } from 'qrcode.react';

const QRCodeGenerator = ({ matchId }) => {
  const matchUrl = `${window.location.origin}/match/${matchId}`;

  const downloadQRCode = () => {
    const svg = document.getElementById('qr-code-svg');
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `match-${matchId}-qr.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };
    
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <Paper shadow="md" radius="md" p="lg">
      <Title order={2} mb="md">QR Kod</Title>
      <Stack align="center" gap="md">
        <Paper withBorder p="md" style={{ backgroundColor: 'white' }}>
          <QRCodeSVG id="qr-code-svg" value={matchUrl} size={200} level="H" includeMargin={true} />
        </Paper>
        <Text size="sm" c="dimmed" ta="center" maw={220}>
          QR kodu taratarak maç sayfasına hızlıca erişebilirsiniz
        </Text>
        <Group>
          <Button size="sm" color="green" onClick={downloadQRCode}>📥 QR Kodu İndir</Button>
          <Button size="sm" color="blue" onClick={() => { navigator.clipboard.writeText(matchUrl); alert('Link kopyalandı!'); }}>🔗 Linki Kopyala</Button>
        </Group>
      </Stack>
    </Paper>
  );
};

export default QRCodeGenerator;
