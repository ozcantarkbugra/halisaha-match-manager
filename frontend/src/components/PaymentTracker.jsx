import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Paper, Title, Text, NumberInput, Button, Stack, Select, Group, Badge } from '@mantine/core';
import { paymentsAPI } from '../services/api';

const PaymentTracker = ({ matchId, currentUser }) => {
  const navigate = useNavigate();
  const [payments, setPayments] = useState([]);
  const [totalPaid, setTotalPaid] = useState(0);
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [loading, setLoading] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState(null);

  useEffect(() => {
    loadPayments();
    // currentUser prop'u varsa onu kullan, gereksiz istek atma
    if (currentUser) {
      setLoggedInUser(currentUser);
    }
  }, [matchId, currentUser]);

  const loadPayments = async () => {
    try {
      const response = await paymentsAPI.getByMatchId(matchId);
      setPayments(response.data.payments);
      setTotalPaid(response.data.totalPaid);
    } catch (error) {
      console.error('Ödemeler yüklenemedi:', error);
    }
  };

  const handleAddPayment = async (e) => {
    e.preventDefault();
    
    // Login kontrolü kaldırıldı - herkes ödeme ekleyebilir
    if (!amount) return;

    setLoading(true);
    try {
      await paymentsAPI.create(matchId, {
        amount: parseFloat(amount),
        payer: {
          name: loggedInUser.name || '',
          surname: loggedInUser.surname || '',
        },
        paymentMethod,
      });
      setAmount('');
      loadPayments();
    } catch (error) {
      console.error('Ödeme eklenemedi:', error);
      alert('Ödeme eklenemedi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper shadow="md" radius="md" p="lg">
      <Title order={2} mb="md">💰 Ödeme Takibi</Title>

      <Paper bg="green.0" p="md" radius="md" mb="md">
        <Text size="sm" c="dimmed">Toplam Ödenen</Text>
        <Title order={3} c="green.6">{totalPaid.toFixed(2)} ₺</Title>
      </Paper>

      <Paper component="form" onSubmit={handleAddPayment} mb="md" p="md" bg="gray.0" radius="md">
        <Stack gap="sm">
          <Group grow>
            <NumberInput placeholder="Tutar (₺)" value={amount} onChange={setAmount} min={0} decimalScale={2} required />
            <Select value={paymentMethod} onChange={setPaymentMethod} data={[{ value: 'cash', label: 'Nakit' }, { value: 'card', label: 'Kart' }, { value: 'online', label: 'Online' }]} />
          </Group>
          <Button type="submit" color="green" fullWidth disabled={loading}>{loading ? 'Ekleniyor...' : 'Ödeme Ekle'}</Button>
        </Stack>
      </Paper>

      <Stack gap="xs">
        {payments.length === 0 ? (
          <Text size="sm" c="dimmed" ta="center" py="md">Henüz ödeme kaydı yok.</Text>
        ) : (
          payments.map((payment) => (
            <Paper key={payment._id} p="md" radius="md" bg={payment.status === 'paid' ? 'green.0' : 'yellow.0'}>
              <Group justify="space-between">
                <div>
                  <Text fw={600}>{payment.payer.name} {payment.payer.surname}</Text>
                  <Text size="sm" c="dimmed">{payment.amount.toFixed(2)} ₺ - {payment.paymentMethod}</Text>
                </div>
                <Badge color={payment.status === 'paid' ? 'green' : 'yellow'} size="sm">
                  {payment.status === 'paid' ? 'Ödendi' : 'Beklemede'}
                </Badge>
              </Group>
            </Paper>
          ))
        )}
      </Stack>
    </Paper>
  );
};

export default PaymentTracker;
