import { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { addBooking, loadBookings, loadSessionUser } from '../data/bookings';
import { formatPeso } from '../data/photos';
import { common, colors } from '../theme';

export default function ReserveScreen({ route, navigation }) {
  const { house } = route.params;
  const [user, setUser] = useState(null);
  const [room, setRoom] = useState(house.room || '');
  const [moveIn, setMoveIn] = useState('');
  const [error, setError] = useState('');
  const full = typeof house.slots === 'number' && house.slots <= 0;

  useEffect(() => {
    loadSessionUser().then(setUser);
  }, []);

  const submit = async () => {
    setError('');
    if (!room.trim()) return setError('Please enter the room you want.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(moveIn) || isNaN(new Date(moveIn).getTime())) {
      return setError('Move-in date must look like 2026-12-15 (year-month-day).');
    }
    if (new Date(moveIn) < new Date(new Date().toDateString())) {
      return setError('Move-in date cannot be in the past.');
    }
    const email = user ? user.email : 'guest';
    const existing = await loadBookings();
    if (existing.some((b) => b.houseId === house.id && b.studentEmail === email && b.status === 'Pending')) {
      return setError('You already have a pending reservation for this house.');
    }
    await addBooking({
      houseId: house.id,
      houseName: house.name,
      room: room.trim(),
      moveIn,
      studentName: user ? user.name : 'Guest Student',
      studentEmail: email,
    });
    Alert.alert('Reservation sent', 'The landlord will review your request. Check My BH for the status.', [
      { text: 'OK', onPress: () => navigation.navigate('Main', { screen: 'MyBH' }) },
    ]);
  };

  return (
    <ScrollView style={common.screen} keyboardShouldPersistTaps="handled">
      <View style={common.card}>
        <Text style={common.title}>{house.name}</Text>
        <Text style={common.text}>{formatPeso(house.price)}/month · {house.walk} to ADSSU gate</Text>
        <Text style={common.muted}>Landlord: {house.landlord}</Text>
      </View>

      {full ? (
        <View style={common.card}>
          <Text style={[common.cardTitle, { color: '#b91c1c' }]}>Fully Occupied</Text>
          <Text style={common.muted}>No rooms are available in this house right now.</Text>
        </View>
      ) : (
        <View style={common.card}>
          <Text style={common.cardTitle}>Reserve a Room</Text>
          <Text style={[common.muted, { marginBottom: 6 }]}>Student: {user ? user.name : 'Guest'}</Text>

          <Text style={common.muted}>Room</Text>
          <TextInput
            value={room}
            onChangeText={setRoom}
            style={{ backgroundColor: colors.card, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: colors.border, marginBottom: 12 }}
          />
          <Text style={common.muted}>Move-in date (YYYY-MM-DD)</Text>
          <TextInput
            value={moveIn}
            onChangeText={setMoveIn}
            placeholder="2026-12-15"
            autoCapitalize="none"
            style={{ backgroundColor: colors.card, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: colors.border, marginBottom: 12 }}
          />
          {!!error && <Text style={{ color: '#b91c1c', marginBottom: 10 }}>{error}</Text>}
          <TouchableOpacity style={common.button} onPress={submit}>
            <Text style={common.buttonText}>Send Reservation Request</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}
