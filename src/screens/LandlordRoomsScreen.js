import { useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Modal, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { loadRooms, saveRooms } from '../data/rooms';
import { common, colors } from '../theme';

const TYPES = ['Bedspace', 'Shared room', 'Private room'];
const AMENITIES = ['Free Wi-Fi', '24/7 Water', 'Bed Frame', 'Study Desk', 'Own CR', 'Submetered', 'Wall Fan', 'Locker'];
const EMPTY = {
  id: null,
  name: '',
  type: 'Bedspace',
  rent: '1200',
  capacity: '2',
  amenities: ['Free Wi-Fi', '24/7 Water', 'Bed Frame'],
  occupied: false,
};

function Pill({ label, active, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 16,
        marginRight: 6,
        marginBottom: 6,
        backgroundColor: active ? colors.primary : colors.card,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <Text style={{ color: active ? '#fff' : colors.text, fontSize: 12 }}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function LandlordRoomsScreen() {
  const [rooms, setRooms] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);

  // READ: load the saved rooms every time this tab is opened
  useFocusEffect(
    useCallback(() => {
      loadRooms().then((r) => {
        setRooms(r);
        setLoaded(true);
      });
    }, [])
  );

  const persist = (next) => {
    setRooms(next);
    saveRooms(next);
  };

  // UPDATE: toggle Vacant / Occupied
  const toggleStatus = (id) =>
    persist(
      rooms.map((r) =>
        r.id === id
          ? { ...r, occupied: !r.occupied, tenant: !r.occupied ? 'Student Tenant' : '' }
          : r
      )
    );

  const openAdd = () => {
    setForm(EMPTY);
    setModalOpen(true);
  };
  const openEdit = (room) => {
    setForm({ ...room, rent: String(room.rent), capacity: String(room.capacity) });
    setModalOpen(true);
  };
  const toggleAmenity = (a) =>
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(a) ? f.amenities.filter((x) => x !== a) : [...f.amenities, a],
    }));

  // CREATE (new room) or UPDATE (edit room)
  const submit = () => {
    const rent = parseInt(form.rent, 10);
    const capacity = parseInt(form.capacity, 10);
    if (!form.name.trim()) {
      Alert.alert('Room', 'Please enter the room name or number.');
      return;
    }
    if (!rent || rent <= 0) {
      Alert.alert('Room', 'Please enter a valid monthly rent.');
      return;
    }
    const data = {
      name: form.name.trim(),
      type: form.type,
      rent,
      capacity: capacity || 1,
      amenities: form.amenities,
      occupied: form.occupied,
    };
    let next;
    if (form.id) {
      next = rooms.map((r) =>
        r.id === form.id ? { ...r, ...data, tenant: data.occupied ? r.tenant || 'Student Tenant' : '' } : r
      );
    } else {
      next = [...rooms, { id: String(Date.now()), ...data, tenant: data.occupied ? 'Student Tenant' : '' }];
    }
    persist(next);
    setModalOpen(false);
  };

  // DELETE
  const removeRoom = () =>
    Alert.alert('Delete room', `Delete "${form.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          persist(rooms.filter((r) => r.id !== form.id));
          setModalOpen(false);
        },
      },
    ]);

  const vacant = rooms.filter((r) => !r.occupied).length;
  const occupied = rooms.length - vacant;

  const input = {
    backgroundColor: colors.card,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 6,
  };

  return (
    <View style={common.screen}>
      <ScrollView>
        <View style={common.card}>
          <Text style={common.title}>Your Boarding House Rooms</Text>
          <Text style={common.muted}>Tap Vacant/Occupied to toggle availability, or Edit to update details.</Text>
          <View style={{ flexDirection: 'row', marginTop: 8 }}>
            <View style={{ backgroundColor: '#d1fae5', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginRight: 8 }}>
              <Text style={{ color: colors.primary, fontWeight: 'bold' }}>{vacant} Vacant</Text>
            </View>
            <View style={{ backgroundColor: colors.border, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
              <Text style={{ color: colors.text, fontWeight: 'bold' }}>{occupied} Occupied</Text>
            </View>
          </View>
          <TouchableOpacity style={common.button} onPress={openAdd}>
            <Text style={common.buttonText}>+ Add Room</Text>
          </TouchableOpacity>
        </View>

        {!loaded && <Text style={common.muted}>Loading rooms...</Text>}
        {loaded && rooms.length === 0 && <Text style={common.muted}>No rooms yet. Tap Add Room.</Text>}

        {rooms.map((r) => (
          <View key={r.id} style={common.card}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View
                style={{
                  backgroundColor: r.occupied ? '#111827' : '#d1fae5',
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 12,
                }}
              >
                <Text style={{ color: r.occupied ? '#fff' : colors.primary, fontSize: 11, fontWeight: 'bold' }}>
                  {r.occupied ? 'OCCUPIED (STUDENT RENTING)' : 'VACANT (READY FOR RENT)'}
                </Text>
              </View>
              <Text style={{ color: colors.primary, fontWeight: 'bold' }}>₱{r.rent.toLocaleString()}</Text>
            </View>

            <Text style={[common.cardTitle, { marginTop: 8 }]}>{r.name}</Text>
            <Text style={common.muted}>{r.type} · {r.capacity} person(s)</Text>
            {r.occupied && <Text style={[common.text, { marginTop: 6 }]}>Current tenant: {r.tenant}</Text>}

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
              {r.amenities.map((a) => (
                <View key={a} style={{ backgroundColor: colors.bg, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, marginRight: 6, marginBottom: 6 }}>
                  <Text style={{ fontSize: 11, color: colors.text }}>✓ {a}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity style={r.occupied ? common.buttonOutline : common.button} onPress={() => toggleStatus(r.id)}>
              <Text style={r.occupied ? common.buttonOutlineText : common.buttonText}>
                {r.occupied ? 'Set to "Vacant" (Mark Available)' : 'Set to "Occupied" (Mark Taken)'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={common.buttonOutline} onPress={() => openEdit(r)}>
              <Text style={common.buttonOutlineText}>Edit Room Details</Text>
            </TouchableOpacity>
          </View>
        ))}
        <View style={{ height: 24 }} />
      </ScrollView>

      <Modal visible={modalOpen} animationType="slide" onRequestClose={() => setModalOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
          <View style={{ padding: 16 }}>
            <Text style={common.title}>{form.id ? 'Edit Room Details' : 'Add New Room'}</Text>
          </View>
          <ScrollView style={{ paddingHorizontal: 16 }}>
            <Text style={common.cardTitle}>Room name / number</Text>
            <TextInput
              value={form.name}
              onChangeText={(t) => setForm((f) => ({ ...f, name: t }))}
              placeholder="e.g. Room 01"
              style={input}
            />

            <Text style={[common.cardTitle, { marginTop: 14 }]}>Room type</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>
              {TYPES.map((t) => (
                <Pill key={t} label={t} active={form.type === t} onPress={() => setForm((f) => ({ ...f, type: t }))} />
              ))}
            </View>

            <View style={{ flexDirection: 'row', marginTop: 14 }}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={common.cardTitle}>Monthly rent (₱)</Text>
                <TextInput
                  value={form.rent}
                  onChangeText={(t) => setForm((f) => ({ ...f, rent: t.replace(/[^0-9]/g, '') }))}
                  keyboardType="number-pad"
                  style={input}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={common.cardTitle}>Capacity</Text>
                <TextInput
                  value={form.capacity}
                  onChangeText={(t) => setForm((f) => ({ ...f, capacity: t.replace(/[^0-9]/g, '') }))}
                  keyboardType="number-pad"
                  style={input}
                />
              </View>
            </View>

            <Text style={[common.cardTitle, { marginTop: 14 }]}>Inclusions & amenities</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>
              {AMENITIES.map((a) => (
                <Pill key={a} label={a} active={form.amenities.includes(a)} onPress={() => toggleAmenity(a)} />
              ))}
            </View>

            <Text style={[common.cardTitle, { marginTop: 14 }]}>Status</Text>
            <View style={{ flexDirection: 'row', marginTop: 6 }}>
              <Pill label="Vacant (Available)" active={!form.occupied} onPress={() => setForm((f) => ({ ...f, occupied: false }))} />
              <Pill label="Occupied" active={form.occupied} onPress={() => setForm((f) => ({ ...f, occupied: true }))} />
            </View>
            <View style={{ height: 16 }} />
          </ScrollView>

          <View style={{ padding: 16 }}>
            <TouchableOpacity style={[common.button, { marginTop: 0 }]} onPress={submit}>
              <Text style={common.buttonText}>{form.id ? 'SAVE ROOM CHANGES' : 'SAVE & PUBLISH ROOM'}</Text>
            </TouchableOpacity>
            {form.id && (
              <TouchableOpacity style={[common.buttonOutline, { borderColor: '#b91c1c' }]} onPress={removeRoom}>
                <Text style={[common.buttonOutlineText, { color: '#b91c1c' }]}>DELETE ROOM</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={common.buttonOutline} onPress={() => setModalOpen(false)}>
              <Text style={common.buttonOutlineText}>CANCEL</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}
