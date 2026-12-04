import { useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { houses } from '../data/houses';
import { formatPeso } from '../data/photos';
import { common, colors } from '../theme';

const STUDENTS_KEY = 'staynest:adminStudents';
const LEDGER_KEY = 'staynest:adminLedger';

// Demo data only (no real student info)
const DEFAULT_STUDENTS = [
  { id: 's1', name: 'Demo Student 1', course: 'BSIT - 1st Year', status: 'pending' },
  { id: 's2', name: 'Demo Student 2', course: 'BSIT - 3rd Year', status: 'approved' },
  { id: 's3', name: 'Demo Student 3', course: 'BSECE - 2nd Year', status: 'pending' },
  { id: 's4', name: 'Demo Student 4', course: 'DIFT - 1st Year', status: 'approved' },
];
const DEFAULT_LEDGER = [
  { code: 'SN-DEMO-001', house: houses[0].name, rent: 1200, status: 'pending' },
  { code: 'SN-DEMO-002', house: houses[0].name, rent: 1200, status: 'pending' },
  { code: 'SN-DEMO-003', house: houses[1].name, rent: 1100, status: 'cleared' },
  { code: 'SN-DEMO-004', house: houses[2].name, rent: 1300, status: 'remitted' },
];

async function load(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    console.log('Admin load error:', e.message);
    return fallback;
  }
}
const save = (key, v) =>
  AsyncStorage.setItem(key, JSON.stringify(v)).catch((e) => console.log('Admin save error:', e.message));

const BADGE = {
  approved: ['#DCFCE7', '#166534'], cleared: ['#DCFCE7', '#166534'], remitted: ['#DBEAFE', '#1E40AF'],
  pending: ['#FEF3C7', '#92400E'], needs_fix: ['#FEE2E2', '#991B1B'], rejected: ['#FEE2E2', '#991B1B'],
};
function Badge({ status }) {
  const [bg, fg] = BADGE[status] || BADGE.pending;
  return (
    <View style={{ backgroundColor: bg, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 }}>
      <Text style={{ color: fg, fontSize: 11, fontWeight: '700' }}>{status.replace('_', ' ').toUpperCase()}</Text>
    </View>
  );
}
function Btn({ label, onPress, solid = true }) {
  return (
    <TouchableOpacity onPress={onPress} style={{
      flex: 1, marginHorizontal: 3, paddingVertical: 8, borderRadius: 8, alignItems: 'center',
      backgroundColor: solid ? colors.primary : colors.card, borderWidth: 1, borderColor: colors.primary,
    }}>
      <Text style={{ color: solid ? '#fff' : colors.primary, fontSize: 12, fontWeight: '600' }}>{label}</Text>
    </TouchableOpacity>
  );
}
function useStored(key, fallback) {
  const [items, setItems] = useState(fallback);
  useFocusEffect(useCallback(() => { load(key, fallback).then(setItems); }, [key]));
  const update = (next) => { setItems(next); save(key, next); };
  return [items, update];
}

// ---------- Queue (students COR + landlords) ----------
export function AdminQueue() {
  const [tab, setTab] = useState('students');
  const [students, setStudents] = useStored(STUDENTS_KEY, DEFAULT_STUDENTS);
  const setStatus = (id, status) =>
    setStudents(students.map((s) => (s.id === id ? { ...s, status } : s)));
  const pending = students.filter((s) => s.status === 'pending' || s.status === 'needs_fix').length;

  return (
    <ScrollView style={common.screen} contentContainerStyle={{ padding: 16 }}>
      <Text style={common.title}>Accreditation Queue</Text>
      <Text style={common.muted}>{houses.filter((h) => h.verified).length} houses verified · {pending} student COR pending</Text>
      <View style={{ flexDirection: 'row', marginVertical: 12 }}>
        <Btn label="Student COR" solid={tab === 'students'} onPress={() => setTab('students')} />
        <Btn label="Landlords" solid={tab === 'landlords'} onPress={() => setTab('landlords')} />
      </View>
      {tab === 'students' ? students.map((s) => (
        <View key={s.id} style={common.card}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontWeight: '700', color: colors.text }}>{s.name}</Text>
            <Badge status={s.status} />
          </View>
          <Text style={common.muted}>{s.course}</Text>
          {s.status !== 'approved' && (
            <View style={{ flexDirection: 'row', marginTop: 10 }}>
              <Btn label="Approve" onPress={() => setStatus(s.id, 'approved')} />
              <Btn label="Revision" solid={false} onPress={() => setStatus(s.id, 'needs_fix')} />
              <Btn label="Reject" solid={false} onPress={() => setStatus(s.id, 'rejected')} />
            </View>
          )}
        </View>
      )) : houses.map((h) => (
        <View key={h.id} style={common.card}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontWeight: '700', color: colors.text, flex: 1 }}>{h.name}</Text>
            <Badge status={h.verified ? 'approved' : 'pending'} />
          </View>
          <Text style={common.muted}>{h.landlord} · {h.totalRooms} rooms</Text>
        </View>
      ))}
      <TouchableOpacity onPress={() => { setStudents(DEFAULT_STUDENTS); }}>
        <Text style={{ color: colors.primary, textAlign: 'center', marginTop: 8 }}>Reset demo queue</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// ---------- Landlords ----------
export function AdminLandlords() {
  return (
    <ScrollView style={common.screen} contentContainerStyle={{ padding: 16 }}>
      <Text style={common.title}>Accredited Landlords</Text>
      <Text style={common.muted}>Total landlords: {houses.length}</Text>
      {houses.map((h) => (
        <View key={h.id} style={common.card}>
          <Text style={{ fontWeight: '700', color: colors.text }}>{h.landlord}</Text>
          <Text style={common.muted}>{h.name}</Text>
          <Text style={common.muted}>{h.address} · {h.totalRooms} rooms</Text>
        </View>
      ))}
    </ScrollView>
  );
}

// ---------- Students ----------
export function AdminStudents() {
  const [students] = useStored(STUDENTS_KEY, DEFAULT_STUDENTS);
  return (
    <ScrollView style={common.screen} contentContainerStyle={{ padding: 16 }}>
      <Text style={common.title}>Student Roster</Text>
      <Text style={common.muted}>Total students: {students.length}</Text>
      {students.map((s) => (
        <View key={s.id} style={[common.card, { flexDirection: 'row', justifyContent: 'space-between' }]}>
          <View>
            <Text style={{ fontWeight: '700', color: colors.text }}>{s.name}</Text>
            <Text style={common.muted}>{s.course}</Text>
          </View>
          <Badge status={s.status} />
        </View>
      ))}
    </ScrollView>
  );
}

// ---------- Houses ----------
export function AdminHouses() {
  return (
    <ScrollView style={common.screen} contentContainerStyle={{ padding: 16 }}>
      <Text style={common.title}>Certified Boarding Houses</Text>
      <Text style={common.muted}>{houses.length} partners · AY 2026-2027</Text>
      {houses.map((h) => (
        <View key={h.id} style={common.card}>
          <Text style={{ fontWeight: '700', color: colors.text }}>{h.name}</Text>
          <Text style={common.muted}>Landlord: {h.landlord}</Text>
          <Text style={common.muted}>{h.walk} · {formatPeso(h.price)}/month</Text>
        </View>
      ))}
    </ScrollView>
  );
}

// ---------- Ledger ----------
export function AdminLedger() {
  const [rows, setRows] = useStored(LEDGER_KEY, DEFAULT_LEDGER);
  const gross = rows.reduce((a, r) => a + r.rent, 0);
  const fee = gross * 0.05;
  const next = { pending: 'cleared', cleared: 'remitted' };
  const act = { pending: 'Approve', cleared: 'Mark Remitted' };
  const advance = (code) =>
    setRows(rows.map((r) => (r.code === code && next[r.status] ? { ...r, status: next[r.status] } : r)));

  return (
    <ScrollView style={common.screen} contentContainerStyle={{ padding: 16 }}>
      <Text style={common.title}>Financial Ledger</Text>
      <View style={{ flexDirection: 'row' }}>
        <View style={[common.card, { flex: 1, marginRight: 4 }]}>
          <Text style={common.muted}>Gross rent</Text>
          <Text style={common.title}>{formatPeso(gross)}</Text>
        </View>
        <View style={[common.card, { flex: 1, marginLeft: 4 }]}>
          <Text style={common.muted}>5% platform fee</Text>
          <Text style={common.title}>{formatPeso(fee)}</Text>
        </View>
      </View>
      <Text style={common.muted}>Landlord net payout (95%): {formatPeso(gross - fee)}</Text>
      {rows.map((r) => (
        <View key={r.code} style={common.card}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontWeight: '700', color: colors.text }}>{r.code}</Text>
            <Badge status={r.status} />
          </View>
          <Text style={common.muted}>{r.house} · {formatPeso(r.rent)}</Text>
          {next[r.status] && (
            <View style={{ flexDirection: 'row', marginTop: 8 }}>
              <Btn label={act[r.status]} onPress={() => advance(r.code)} />
            </View>
          )}
        </View>
      ))}
      <TouchableOpacity onPress={() => Alert.alert('Reset', 'Reset ledger to demo data?', [
        { text: 'Cancel' }, { text: 'Reset', onPress: () => setRows(DEFAULT_LEDGER) }])}>
        <Text style={{ color: colors.primary, textAlign: 'center', marginTop: 8 }}>Reset demo ledger</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// ---------- Account (the only place with Log Out) ----------
export function AdminAccount({ navigation }) {
  const [user, setUser] = useState(null);
  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem('staynest:currentUser')
        .then((raw) => setUser(raw ? JSON.parse(raw) : null))
        .catch((e) => console.log('Load admin error:', e.message));
    }, [])
  );
  const logOut = async () => {
    try {
      await AsyncStorage.removeItem('staynest:currentUser');
    } catch (e) {
      console.log('Log out error:', e.message);
    }
    navigation.getParent()?.reset({ index: 0, routes: [{ name: 'Login' }] });
  };
  return (
    <ScrollView style={common.screen} contentContainerStyle={{ padding: 16 }}>
      <Text style={common.title}>Account</Text>
      <View style={common.card}>
        <Text style={common.cardTitle}>{user ? user.name : 'Administrator'}</Text>
        <Text style={common.muted}>{user ? user.email : 'Not signed in'}</Text>
        <View style={{ alignSelf: 'flex-start', marginTop: 8 }}>
          <Badge status="approved" />
        </View>
        <Text style={[common.muted, { marginTop: 8 }]}>ADSSU and Bunawan LGU - Admin Console</Text>
      </View>
      <TouchableOpacity
        onPress={logOut}
        style={{ paddingVertical: 12, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: '#b91c1c' }}
      >
        <Text style={{ color: '#b91c1c', fontWeight: '700' }}>LOG OUT</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
