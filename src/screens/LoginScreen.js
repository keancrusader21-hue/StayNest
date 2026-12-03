import { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { common, colors } from '../theme';

const ACCOUNTS_KEY = 'staynest:accounts';
const SESSION_KEY = 'staynest:currentUser';
const ROLES = ['Student', 'Landlord', 'Admin'];
const REGISTER_ROLES = ['Student', 'Landlord']; // Admin accounts cannot be self-registered

// Demo only: not real security (AsyncStorage is not encrypted).
const hash = (s) => {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return String(h);
};

const DEMO_ACCOUNTS = [
  { name: 'Demo Student', email: 'student@adssu.edu.ph', role: 'Student', pw: hash('student123') },
  { name: 'Demo Landlord', email: 'landlord@staynest.ph', role: 'Landlord', pw: hash('landlord123') },
  { name: 'Demo Admin', email: 'admin@staynest.ph', role: 'Admin', pw: hash('admin123') },
];

async function loadAccounts() {
  try {
    const raw = await AsyncStorage.getItem(ACCOUNTS_KEY);
    const saved = raw ? JSON.parse(raw) : [];
    const missing = DEMO_ACCOUNTS.filter((d) => !saved.some((a) => a.email === d.email));
    return [...saved, ...missing];
  } catch (e) {
    console.log('Load accounts error:', e.message);
    return DEMO_ACCOUNTS;
  }
}

export default function LoginScreen({ navigation }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'register'
  const [role, setRole] = useState('Student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  // READ: make sure the demo accounts exist on first open
  useEffect(() => {
    loadAccounts().then((all) =>
      AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(all)).catch(() => {})
    );
  }, []);

  const inputStyle = {
    backgroundColor: colors.card, padding: 12, borderRadius: 8, marginBottom: 12,
    borderWidth: 1, borderColor: colors.border,
  };

  const switchMode = (m) => {
    setMode(m);
    setError('');
    setInfo('');
    if (m === 'register' && role === 'Admin') setRole('Student');
  };

  const goHome = (account) => {
    AsyncStorage.setItem(SESSION_KEY, JSON.stringify({ name: account.name, email: account.email, role: account.role }))
      .catch(() => {});
    navigation.replace(
      account.role === 'Admin' ? 'AdminMain' : account.role === 'Landlord' ? 'LandlordMain' : 'Main'
    );
  };

  const signIn = async () => {
    setError('');
    const mail = email.trim().toLowerCase();
    if (!mail || !password) return setError('Please enter your email and password.');
    const accounts = await loadAccounts();
    const found = accounts.find((a) => a.email === mail && a.pw === hash(password));
    if (!found) return setError('Wrong email or password. No account yet? Tap Register.');
    if (found.role !== role) return setError(`This account is a ${found.role}. Select "${found.role}" above.`);
    goHome(found);
  };

  const register = async () => {
    setError('');
    const mail = email.trim().toLowerCase();
    if (!name.trim()) return setError('Please enter your full name.');
    if (!/^\S+@\S+\.\S+$/.test(mail)) return setError('Please enter a valid email address.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    if (password !== confirm) return setError('Passwords do not match.');
    const accounts = await loadAccounts();
    if (accounts.some((a) => a.email === mail)) return setError('That email is already registered. Please sign in.');
    const next = [...accounts, { name: name.trim(), email: mail, role, pw: hash(password) }];
    try {
      // CREATE: save the new account on the phone
      await AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(next));
    } catch (e) {
      return setError('Could not save your account. Please try again.');
    }
    setMode('signin');
    setPassword('');
    setConfirm('');
    setInfo('Account created! Sign in with your email and password.');
  };

  const roles = mode === 'register' ? REGISTER_ROLES : ROLES;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={common.screen}
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[common.title, { fontSize: 28 }]}>StayNest</Text>
        <Text style={[common.muted, { marginBottom: 16 }]}>A Smarter Way to Find Boarding Houses</Text>

        <View style={{ flexDirection: 'row', marginBottom: 16 }}>
          {['signin', 'register'].map((m) => (
            <TouchableOpacity
              key={m}
              onPress={() => switchMode(m)}
              style={{
                flex: 1, padding: 10, marginRight: m === 'signin' ? 6 : 0, borderRadius: 8,
                borderBottomWidth: 3, borderBottomColor: mode === m ? colors.primary : 'transparent',
              }}
            >
              <Text style={{ textAlign: 'center', fontWeight: '700', color: mode === m ? colors.primary : colors.muted }}>
                {m === 'signin' ? 'Sign In' : 'Register'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ flexDirection: 'row', marginBottom: 16 }}>
          {roles.map((r) => (
            <TouchableOpacity
              key={r}
              onPress={() => setRole(r)}
              style={{
                flex: 1, padding: 10, marginRight: 6, borderRadius: 8,
                backgroundColor: role === r ? colors.primary : colors.border,
              }}
            >
              <Text style={{ textAlign: 'center', color: role === r ? '#fff' : colors.text }}>{r}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {mode === 'register' && (
          <TextInput placeholder="Full name" value={name} onChangeText={setName} style={inputStyle} />
        )}
        <TextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          style={inputStyle}
        />
        <TextInput
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={inputStyle}
        />
        {mode === 'register' && (
          <TextInput
            placeholder="Confirm password"
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
            style={inputStyle}
          />
        )}

        {!!error && <Text style={{ color: '#b91c1c', marginBottom: 10 }}>{error}</Text>}
        {!!info && <Text style={{ color: colors.primary, marginBottom: 10 }}>{info}</Text>}

        <TouchableOpacity style={common.button} onPress={mode === 'signin' ? signIn : register}>
          <Text style={common.buttonText}>{mode === 'signin' ? `Sign In as ${role}` : `Create ${role} Account`}</Text>
        </TouchableOpacity>

        {mode === 'signin' && (
          <Text style={[common.muted, { marginTop: 16, textAlign: 'center' }]}>
            Demo accounts: student@adssu.edu.ph / student123{'\n'}
            landlord@staynest.ph / landlord123 · admin@staynest.ph / admin123
          </Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
