import { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { houses } from '../data/houses';
import { loadBookings, loadSessionUser } from '../data/bookings';
import { common, colors } from '../theme';

const FEEDBACK_KEY = 'staynest:feedback';
const TAGS = ['24/7 Water', 'Fast Wi-Fi', 'Safe & Gated', 'Responsive Landlord', 'Quiet for Study', 'Clean Facilities'];

// Mock tenancy data (demo). It will be replaced by the database later.
const tenancy = {
  houseId: '1',
  room: 'Room 101 - 4-Person Airflow Bedspace',
  moveIn: '2026-11-01',
  rent: 1200,
  method: 'Cash/On-Site',
  status: 'APPROVED',
  curfew: '10:00 PM',
  stay: '1 Semester (5 Months)',
  ledger: [
    { code: 'SN-2026-31972', period: '2026-11-01', method: 'Cash/On-Site', status: 'Pending' },
    { code: 'SN-2026-97437', period: '2026-11-01', method: 'Cash/On-Site', status: 'Approved' },
    { code: 'SN-2026-49040', period: '2026-10-01', method: 'Cash/On-Site', status: 'Approved' },
  ],
};

const user = { name: 'Kean Ide' };

// Reservations the logged-in student sent (status is changed by the landlord)
function MyReservations({ navigation }) {
  const [mine, setMine] = useState([]);
  useFocusEffect(
    useCallback(() => {
      (async () => {
        const user = await loadSessionUser();
        const all = await loadBookings();
        setMine(all.filter((b) => (user ? b.studentEmail === user.email : b.studentEmail === 'guest')));
      })();
    }, [])
  );
  const color = (st) => (st === 'Approved' ? colors.primary : st === 'Declined' ? '#b91c1c' : '#b45309');
  return (
    <View style={common.card}>
      <Text style={common.cardTitle}>My Reservations ({mine.length})</Text>
      {mine.length === 0 ? (
        <Text style={common.muted}>No reservations yet. Open a house in Explore and tap Reserve a Room.</Text>
      ) : (
        mine.map((b) => (
          <View key={b.id} style={{ marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border }}>
            <Text style={{ fontWeight: '700', color: colors.text }}>{b.houseName}</Text>
            <Text style={common.muted}>{b.room} · Move-in {b.moveIn}</Text>
            <Text style={{ fontWeight: 'bold', color: color(b.status) }}>{b.status.toUpperCase()}</Text>
          </View>
        ))
      )}
      <TouchableOpacity style={[common.buttonOutline, { marginTop: 10 }]} onPress={() => navigation.navigate('Explore')}>
        <Text style={common.buttonOutlineText}>Find a house to reserve</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function MyBHScreen({ navigation }) {
  const house = houses.find((h) => h.id === tenancy.houseId);

  const [month, setMonth] = useState('December 2026');
  const [rating, setRating] = useState(5);
  const [tags, setTags] = useState([]);
  const [text, setText] = useState('');
  const [feedback, setFeedback] = useState([]);
  const [loaded, setLoaded] = useState(false);

  // READ: load the saved feedback when the screen opens
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(FEEDBACK_KEY);
        if (raw) setFeedback(JSON.parse(raw));
      } catch (e) {
        console.log('Load feedback error:', e.message);
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  const persist = async (next) => {
    setFeedback(next);
    try {
      await AsyncStorage.setItem(FEEDBACK_KEY, JSON.stringify(next));
    } catch (e) {
      console.log('Save feedback error:', e.message);
    }
  };

  // CREATE: post a new feedback
  const postFeedback = () => {
    if (!text.trim()) {
      Alert.alert('Feedback', 'Please write your feedback first.');
      return;
    }
    const entry = {
      id: String(Date.now()),
      name: user.name,
      rating,
      tags,
      text: text.trim(),
      date: new Date().toLocaleDateString(),
    };
    persist([entry, ...feedback]);
    setText('');
    setTags([]);
  };

  // DELETE: remove one feedback
  const removeFeedback = (id) => persist(feedback.filter((f) => f.id !== id));

  const toggleTag = (t) =>
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const payRent = () =>
    Alert.alert(
      'Pay Monthly Rent (GCash)',
      `Demo only. In the real system you pay ₱${tenancy.rent} for ${month} through GCash Escrow (5% safety fee, 95% remitted to ${house.landlord}).`
    );

  const pill = (label, active, onPress) => (
    <TouchableOpacity
      key={label}
      onPress={onPress}
      style={{
        paddingHorizontal: 12,
        paddingVertical: 6,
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

  return (
    <ScrollView style={common.screen}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
        <Text style={[common.title, { flex: 1 }]}>My Boarding House</Text>
        <View style={{ backgroundColor: '#d1fae5', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
          <Text style={{ color: colors.primary, fontSize: 11, fontWeight: 'bold' }}>ACTIVE TENANCY</Text>
        </View>
      </View>
      <Text style={[common.muted, { marginBottom: 10 }]}>
        Your ADSSU boarding house details, monthly rent payments, move-in pass, and advisories
      </Text>

      <MyReservations navigation={navigation} />

      <View style={common.card}>
        <Text style={common.cardTitle}>{house.name}</Text>
        <Text style={common.muted}>{house.address}</Text>
        <Text style={[common.muted, { marginTop: 4 }]}>
          {house.distanceKm} km from ADSSU · {house.walk} · Curfew: {tenancy.curfew}
        </Text>
        <TouchableOpacity style={common.button} onPress={payRent}>
          <Text style={common.buttonText}>Pay Monthly Rent (GCash)</Text>
        </TouchableOpacity>
        <View style={{ flexDirection: 'row' }}>
          <TouchableOpacity
            style={[common.buttonOutline, { flex: 1, marginRight: 8 }]}
            onPress={() => navigation.navigate('Chat', { house })}
          >
            <Text style={common.buttonOutlineText}>Message Landlord</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[common.buttonOutline, { flex: 1 }]}
            onPress={() => navigation.navigate('HouseDetails', { house })}
          >
            <Text style={common.buttonOutlineText}>View Listing</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={common.card}>
        <Text style={common.muted}>ASSIGNED ROOM</Text>
        <Text style={common.cardTitle}>{tenancy.room}</Text>
        <Text style={common.muted}>Move-in: {tenancy.moveIn}</Text>
      </View>

      <View style={common.card}>
        <Text style={common.muted}>MONTHLY RENT & LEDGER</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={common.title}>₱{tenancy.rent.toFixed(2)}</Text>
          <Text style={{ color: colors.primary, fontWeight: 'bold' }}>{tenancy.status}</Text>
        </View>
        <Text style={common.muted}>{tenancy.method}</Text>
        <Text style={[common.muted, { marginTop: 8 }]}>Landlord: {house.landlord} (contact through Chat)</Text>
      </View>

      <View style={common.card}>
        <Text style={common.cardTitle}>Monthly Rent Billing & GCash History</Text>
        <View style={{ flexDirection: 'row', marginTop: 8, flexWrap: 'wrap' }}>
          {['December 2026', 'January 2027'].map((m) => pill(m, month === m, () => setMonth(m)))}
        </View>
        {tenancy.ledger.map((r) => (
          <View
            key={r.code + r.period}
            style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border }}
          >
            <Text style={{ fontWeight: 'bold', color: colors.text }}>{r.code}</Text>
            <Text style={common.muted}>
              {r.period} · {r.method} · {r.status}
            </Text>
          </View>
        ))}
      </View>

      <View style={common.card}>
        <Text style={common.cardTitle}>Landlord Announcements (0)</Text>
        <Text style={common.muted}>
          No new house advisories yet. Water schedule updates, curfew reminders, and maintenance notices will appear here.
        </Text>
      </View>

      <View style={[common.card, { backgroundColor: colors.dark }]}>
        <Text style={{ color: '#6ee7b7', fontSize: 11 }}>OFFICIAL VERIFICATION</Text>
        <Text style={[common.title, { color: '#fff' }]}>Digital Move-In Pass</Text>
        <Text style={{ color: '#d1fae5' }}>Resident: {user.name}</Text>
        <Text style={{ color: '#d1fae5' }}>Stay Duration: {tenancy.stay}</Text>
        <Text style={{ color: '#d1fae5' }}>Payment Method: {tenancy.method}</Text>
        <Text style={{ color: '#fcd34d', marginTop: 6 }}>Protected by StayNest 5% Escrow · ADSSU Accredited</Text>
      </View>

      <View style={common.card}>
        <Text style={common.cardTitle}>Share Feedback for {house.landlord}</Text>
        <Text style={common.muted}>
          Help incoming ADSSU students choose safe housing · Current rating: {house.rating} ★ ({house.reviews} reviews)
        </Text>

        <View style={{ flexDirection: 'row', marginVertical: 10 }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <TouchableOpacity key={n} onPress={() => setRating(n)}>
              <Text style={{ fontSize: 28, color: '#f59e0b' }}>{n <= rating ? '★' : '☆'}</Text>
            </TouchableOpacity>
          ))}
          <Text style={[common.text, { marginLeft: 8, alignSelf: 'center' }]}>{rating}.0 / 5.0</Text>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {TAGS.map((t) => pill(t, tags.includes(t), () => toggleTag(t)))}
        </View>

        <TextInput
          placeholder={`Write your feedback about staying at ${house.name}...`}
          value={text}
          onChangeText={setText}
          multiline
          style={{
            backgroundColor: colors.bg,
            padding: 10,
            borderRadius: 8,
            marginTop: 8,
            minHeight: 70,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        />
        <TouchableOpacity style={common.button} onPress={postFeedback}>
          <Text style={common.buttonText}>Post Feedback</Text>
        </TouchableOpacity>

        <Text style={[common.muted, { marginTop: 12, fontWeight: 'bold' }]}>MY FEEDBACK (SAVED ON THIS PHONE)</Text>
        {!loaded && <Text style={common.muted}>Loading...</Text>}
        {loaded && feedback.length === 0 && <Text style={common.muted}>No feedback posted yet.</Text>}
        {feedback.map((f) => (
          <View
            key={f.id}
            style={{ marginTop: 8, padding: 10, borderRadius: 10, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border }}
          >
            <Text style={{ fontWeight: 'bold', color: colors.text }}>
              {f.name} · ★ {f.rating}.0
            </Text>
            {f.tags.length > 0 && <Text style={common.muted}>{f.tags.join(' · ')}</Text>}
            <Text style={common.text}>{f.text}</Text>
            <Text style={common.muted}>{f.date}</Text>
            <TouchableOpacity onPress={() => removeFeedback(f.id)}>
              <Text style={{ color: '#b91c1c', marginTop: 4 }}>Delete</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}
