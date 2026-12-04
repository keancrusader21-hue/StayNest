import AsyncStorage from '@react-native-async-storage/async-storage';

export const BOOKINGS_KEY = 'staynest:bookings';
export const SESSION_KEY = 'staynest:currentUser';

// READ
export async function loadBookings() {
  try {
    const raw = await AsyncStorage.getItem(BOOKINGS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.log('Load bookings error:', e.message);
    return [];
  }
}

// CREATE / UPDATE (saves the whole list)
export async function saveBookings(list) {
  try {
    await AsyncStorage.setItem(BOOKINGS_KEY, JSON.stringify(list));
  } catch (e) {
    console.log('Save bookings error:', e.message);
  }
}

export async function addBooking(data) {
  const list = await loadBookings();
  const next = [{ ...data, id: 'bk' + Date.now(), status: 'Pending', createdAt: new Date().toISOString() }, ...list];
  await saveBookings(next);
  return next;
}

export async function loadSessionUser() {
  try {
    const raw = await AsyncStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}
