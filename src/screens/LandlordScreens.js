import { useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadRooms, resetRooms } from '../data/rooms';
import { houses } from '../data/houses';
import { loadBookings, saveBookings, BOOKINGS_KEY } from '../data/bookings';
import { common, colors } from '../theme';

const PERMITS_KEY = 'staynest:landlordPermits';
const DEFAULT_PERMITS = [
  { key: 'mayor', label: 'LGU PERMIT', title: "Mayor's Business Permit", authority: 'Municipality of Bunawan', status: 'pending' },
  { key: 'fire', label: 'FIRE SAFETY (FSIC)', title: 'Fire Safety Inspection Cert', authority: 'BFP Bunawan Station', status: 'pending' },
  { key: 'land', label: 'LAND TITLE', title: 'Proof of Ownership / Title', authority: 'Property owner', status: 'pending' },
  { key: 'id', label: 'OWNER IDENTITY', title: 'Valid Government ID', authority: 'StayNest KYC Check', status: 'pending' },
];

const HOUSE = houses[0]; // demo: the landlord of the first house

function Stat({ label, value, note }) {
  return (
    <View style={[common.card, { flex: 1, marginHorizontal: 4 }]}>
      <Text style={{ fontSize: 10, color: colors.muted }}>{label}</Text>
      <Text style={[common.title, { marginTop: 4, marginBottom: 2 }]}>{value}</Text>
      <Text style={common.muted}>{note}</Text>
    </View>
  );
}

// ---------- Overview ----------
export function LandlordOverview() {
  const [rooms, setRooms] = useState([]);
  const [permits, setPermits] = useState(DEFAULT_PERMITS);

  useFocusEffect(
    useCallback(() => {
      loadRooms().then(setRooms);
      AsyncStorage.getItem(PERMITS_KEY)
        .then((raw) => raw && setPermits(JSON.parse(raw)))
        .catch((e) => console.log('Load permits error:', e.message));
    }, [])
  );

  // UPDATE: mark a document as submitted / pending
  const togglePermit = (key) => {
    const next = permits.map((p) =>
      p.key === key ? { ...p, status: p.status === 'pending' ? 'submitted' : 'pending' } : p
    );
    setPermits(next);
    AsyncStorage.setItem(PERMITS_KEY, JSON.stringify(next)).catch(() => {});
  };

  const occupied = rooms.filter((r) => r.occupied).length;
  const rate = rooms.length ? Math.round((occupied / rooms.length) * 100) : 0;
  const volume = rooms.filter((r) => r.occupied).reduce((s, r) => s + r.rent, 0);
  const submitted = permits.filter((p) => p.status === 'submitted').length;

  return (
    <ScrollView style={common.screen}>
      <View style={[common.card, { backgroundColor: colors.dark }]}>
        <Text style={[common.title, { color: '#fff' }]}>{HOUSE.name} Hub</Text>
        <Text style={{ color: '#fcd34d', fontWeight: 'bold' }}>Premium Pro</Text>
      </View>

      <View style={{ flexDirection: 'row' }}>
        <Stat label="LIVE OCCUPANCY RATE" value={`${rate}%`} note={`${occupied}/${rooms.length} · ${rooms.length - occupied} rooms ready for move-in`} />
        <Stat label="ACTIVE ROOM LISTINGS" value={String(rooms.length)} note="All listed on StayNest" />
      </View>
      <View style={{ flexDirection: 'row' }}>
        <Stat label="MONTHLY RENT VOLUME" value={`₱${volume.toLocaleString()}`} note="Projected student rent" />
        <Stat label="TENANT INQUIRIES" value="7" note="5 pending · 0 scheduled visits" />
      </View>

      <View style={[common.card, { backgroundColor: colors.dark }]}>
        <Text style={[common.cardTitle, { color: '#fcd34d' }]}>LGU Compliance Permit Submission Tracker</Text>
        <Text style={{ color: '#d1fae5', marginBottom: 8 }}>
          Official municipal accreditation requirements for ADSSU Bunawan student housing · {submitted}/{permits.length} submitted
        </Text>
        {permits.map((p) => (
          <View key={p.key} style={{ backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: 12, marginBottom: 8 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: '#6ee7b7', fontSize: 11 }}>{p.label}</Text>
              <Text style={{ color: p.status === 'submitted' ? '#6ee7b7' : '#fcd34d', fontSize: 11, fontWeight: 'bold' }}>
                {p.status === 'submitted' ? 'SUBMITTED' : 'PENDING UPLOAD'}
              </Text>
            </View>
            <Text style={{ color: '#fff', fontWeight: 'bold', marginTop: 2 }}>{p.title}</Text>
            <Text style={{ color: '#d1fae5' }}>{p.authority}</Text>
            <TouchableOpacity onPress={() => togglePermit(p.key)}>
              <Text style={{ color: '#fcd34d', marginTop: 6, fontWeight: 'bold' }}>
                {p.status === 'submitted' ? 'Undo' : 'Mark as submitted'}
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      <View style={common.card}>
        <Text style={common.cardTitle}>Student Ratings & Feedback</Text>
        <Text style={common.muted}>Live reviews from verified ADSSU students for {HOUSE.name}</Text>
        <Text style={[common.title, { marginTop: 8 }]}>★ {HOUSE.rating} / 5.0 ({HOUSE.reviews} Reviews)</Text>
        <View style={{ marginTop: 6, padding: 10, borderRadius: 10, backgroundColor: colors.bg }}>
          <Text style={{ fontWeight: 'bold', color: colors.text }}>Resident A · ★ 5.0</Text>
          <Text style={common.text}>Sir replies fast whenever we have questions, and the water never runs out even during busy mornings before 7:30 AM classes.</Text>
        </View>
        <View style={{ marginTop: 6, padding: 10, borderRadius: 10, backgroundColor: colors.bg }}>
          <Text style={{ fontWeight: 'bold', color: colors.text }}>Resident B · ★ 5.0</Text>
          <Text style={common.text}>Super peaceful at night during exam week, and walking to ADSSU main gate takes less than 7 minutes.</Text>
        </View>
      </View>
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

// ---------- Bookings ----------
export function LandlordBookings() {
  const [items, setItems] = useState([]);

  // READ: reservations sent by students (shared storage)
  useFocusEffect(
    useCallback(() => {
      loadBookings().then(setItems);
    }, [])
  );

  // UPDATE: approve or decline, then save
  const set = (id, status) => {
    const next = items.map((b) => (b.id === id ? { ...b, status } : b));
    setItems(next);
    saveBookings(next);
  };

  return (
    <ScrollView style={common.screen}>
      <Text style={common.title}>Incoming Reservations</Text>
      <Text style={[common.muted, { marginBottom: 8 }]}>
        Requests sent by students. Approve or decline.
      </Text>
      {items.length === 0 && (
        <View style={common.card}>
          <Text style={common.muted}>No reservations yet. When a student reserves a room, it appears here.</Text>
        </View>
      )}
      {items.map((b) => (
        <View key={b.id} style={common.card}>
          <Text style={common.cardTitle}>{b.studentName}</Text>
          <Text style={common.muted}>{b.houseName}</Text>
          <Text style={common.muted}>{b.room}</Text>
          <Text style={common.muted}>Move-in: {b.moveIn}</Text>
          <Text style={{ marginTop: 6, fontWeight: 'bold', color: b.status === 'Approved' ? colors.primary : b.status === 'Declined' ? '#b91c1c' : '#b45309' }}>
            {b.status.toUpperCase()}
          </Text>
          {b.status === 'Pending' && (
            <View style={{ flexDirection: 'row' }}>
              <TouchableOpacity style={[common.button, { flex: 1, marginRight: 8 }]} onPress={() => set(b.id, 'Approved')}>
                <Text style={common.buttonText}>Approve</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[common.buttonOutline, { flex: 1 }]} onPress={() => set(b.id, 'Declined')}>
                <Text style={common.buttonOutlineText}>Decline</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

// ---------- Chat ----------
export function LandlordChat() {
  const inquiries = [
    { id: 'c1', text: 'Pwede mo-tan-aw sa room ugma?' },
    { id: 'c2', text: 'Unsaon pag-reserve sir?' },
    { id: 'c3', text: 'Naa ba study table ug WiFi?' },
  ];
  return (
    <ScrollView style={common.screen}>
      <Text style={common.title}>Tenant Inquiries</Text>
      <Text style={[common.muted, { marginBottom: 8 }]}>Demo data. Real chat will come with the database.</Text>
      {inquiries.map((i) => (
        <View key={i.id} style={common.card}>
          <Text style={common.cardTitle}>Student Applicant</Text>
          <Text style={common.text}>{i.text}</Text>
          <TouchableOpacity
            style={common.buttonOutline}
            onPress={() => Alert.alert('Reply', 'Demo only. The reply screen will use the real chat later.')}
          >
            <Text style={common.buttonOutlineText}>Reply</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

// ---------- Earnings ----------
export function LandlordEarnings() {
  const [rooms, setRooms] = useState([]);
  useFocusEffect(
    useCallback(() => {
      loadRooms().then(setRooms);
    }, [])
  );
  const paying = rooms.filter((r) => r.occupied);
  const total = paying.reduce((s, r) => s + r.rent, 0);
  const fee = Math.round(total * 0.05);
  return (
    <ScrollView style={common.screen}>
      <View style={[common.card, { backgroundColor: colors.dark }]}>
        <Text style={{ color: '#6ee7b7', fontSize: 11 }}>PROJECTED MONTHLY RENT</Text>
        <Text style={[common.title, { color: '#fff' }]}>₱{total.toLocaleString()}</Text>
        <Text style={{ color: '#d1fae5' }}>
          After the 5% StayNest safety fee (₱{fee.toLocaleString()}): ₱{(total - fee).toLocaleString()}
        </Text>
      </View>
      {paying.length === 0 && <Text style={common.muted}>No occupied rooms yet.</Text>}
      {paying.map((r) => (
        <View key={r.id} style={common.card}>
          <Text style={common.cardTitle}>{r.name}</Text>
          <Text style={common.muted}>{r.tenant}</Text>
          <Text style={{ color: colors.primary, fontWeight: 'bold', marginTop: 4 }}>₱{r.rent.toLocaleString()} / month</Text>
        </View>
      ))}
    </ScrollView>
  );
}

// ---------- Settings ----------
export function LandlordSettings({ navigation }) {
  const reset = () =>
    Alert.alert('Reset demo data', 'Rooms, permits and reservations will go back to the demo values.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: async () => {
          await resetRooms();
          await AsyncStorage.removeItem(PERMITS_KEY).catch(() => {});
          await AsyncStorage.removeItem(BOOKINGS_KEY).catch(() => {});
          Alert.alert('Done', 'Demo data restored.');
        },
      },
    ]);
  return (
    <ScrollView style={common.screen}>
      <View style={common.card}>
        <Text style={common.title}>{HOUSE.name} Hub</Text>
        <Text style={common.muted}>Landlord: {HOUSE.landlord}</Text>
        <Text style={{ color: '#b45309', fontWeight: 'bold', marginTop: 4 }}>Premium Pro</Text>
      </View>
      <TouchableOpacity style={common.buttonOutline} onPress={reset}>
        <Text style={common.buttonOutlineText}>Reset demo data</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[common.buttonOutline, { borderColor: '#b91c1c' }]}
        onPress={() => navigation.getParent()?.replace('Login')}
      >
        <Text style={[common.buttonOutlineText, { color: '#b91c1c' }]}>LOG OUT</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
