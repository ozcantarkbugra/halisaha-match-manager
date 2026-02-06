import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Paper, Title, Text, TextInput, Button, Stack, Box } from '@mantine/core';
import { messagesAPI } from '../services/api';

const Chat = ({ matchId, currentUser }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const loadMessages = useCallback(async () => {
    try {
      const response = await messagesAPI.getByMatchId(matchId);
      setMessages(response.data);
    } catch (error) {
      console.error('Mesajlar yüklenemedi:', error);
    }
  }, [matchId]);

  useEffect(() => {
    // Sadece ilk yüklemede mesajları getir, otomatik yenileme yok
    loadMessages();
  }, [matchId, loadMessages]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !currentUser) return;

    setLoading(true);
    try {
      await messagesAPI.send(matchId, {
        sender: {
          name: currentUser.name,
          surname: currentUser.surname,
        },
        message: newMessage,
      });
      setNewMessage('');
      loadMessages();
    } catch (error) {
      console.error('Mesaj gönderilemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper shadow="md" radius="md" p="md">
      <Box style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title order={3}>💬 Maç Sohbeti</Title>
        <Button variant="subtle" color="blue" size="compact-sm" onClick={loadMessages} title="Yenile">🔄 Yenile</Button>
      </Box>

      <Box style={{ height: 256, overflowY: 'auto', marginBottom: 16, border: '1px solid var(--mantine-color-default-border)', borderRadius: 4, padding: 8 }}>
        <Stack gap="xs">
          {messages.length === 0 ? (
            <Text size="sm" c="dimmed" ta="center" py="xl">Henüz mesaj yok. İlk mesajı siz yazın!</Text>
          ) : (
            messages.map((msg) => (
              <Paper
                key={msg._id}
                p="sm"
                radius="md"
                bg={currentUser && msg.sender.name === currentUser.name && msg.sender.surname === currentUser.surname ? 'blue.0' : 'gray.0'}
                style={{ marginLeft: currentUser && msg.sender.name === currentUser.name && msg.sender.surname === currentUser.surname ? 'auto' : undefined, maxWidth: '85%' }}
              >
                <Text size="xs" fw={600} c="dark.6">{msg.sender.name} {msg.sender.surname}</Text>
                <Text size="sm">{msg.message}</Text>
                <Text size="xs" c="dimmed" mt={4}>
                  {new Date(msg.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </Paper>
            ))
          )}
        </Stack>
        <div ref={messagesEndRef} />
      </Box>

      {currentUser ? (
        <form onSubmit={handleSend} style={{ display: 'flex', gap: 8 }}>
          <TextInput placeholder="Mesajınızı yazın..." value={newMessage} onChange={(e) => setNewMessage(e.target.value)} maxLength={1000} style={{ flex: 1 }} />
          <Button type="submit" color="green" disabled={loading || !newMessage.trim()}>Gönder</Button>
        </form>
      ) : (
        <Text size="sm" c="dimmed" ta="center">Mesaj göndermek için önce katılım bildirin</Text>
      )}
    </Paper>
  );
};

export default Chat;
