import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'staynest:landlordRooms';

// Demo rooms of the landlord's boarding house (from the web app)
export const DEFAULT_ROOMS = [
  {
    id: 'r101',
    name: 'Room 101 - 4-Person Airflow Bedspace',
    type: 'Bedspace',
    rent: 1200,
    capacity: 4,
    amenities: ['Bed Frame', 'Study Desk', 'Locker', 'Wall Fan', 'Free Wi-Fi', '24/7 Water'],
    occupied: true,
    tenant: 'Student Tenant',
  },
  {
    id: 'r102',
    name: 'Room 102 - 4-Person Airflow Bedspace',
    type: 'Bedspace',
    rent: 1200,
    capacity: 4,
    amenities: ['Bed Frame', 'Study Desk', 'Locker', 'Wall Fan', '24/7 Water'],
    occupied: true,
    tenant: 'New Student Tenant',
  },
  {
    id: 'r201',
    name: 'Room 201 - Solo Private Room',
    type: 'Private room',
    rent: 2200,
    capacity: 1,
    amenities: ['Bed Frame', 'Study Desk', 'Free Wi-Fi'],
    occupied: true,
    tenant: 'Student Tenant',
  },
  {
    id: 'r202',
    name: 'Room 202 - Two-Person Deluxe Bedspace',
    type: 'Bedspace',
    rent: 1400,
    capacity: 2,
    amenities: ['Bed Frame', 'Study Desk', 'Locker'],
    occupied: false,
    tenant: '',
  },
  {
    id: 'r203',
    name: 'Room 203 - Master Study Suite (Aircon Ready)',
    type: 'Private room',
    rent: 2500,
    capacity: 2,
    amenities: ['Bed Frame', 'Study Desk', 'Own CR', 'Submetered'],
    occupied: false,
    tenant: '',
  },
];

// READ
export async function loadRooms() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.log('Load rooms error:', e.message);
  }
  return DEFAULT_ROOMS;
}

// CREATE / UPDATE (saves the whole list)
export async function saveRooms(rooms) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(rooms));
    return true;
  } catch (e) {
    console.log('Save rooms error:', e.message);
    return false;
  }
}

// DELETE everything saved and go back to the demo rooms
export async function resetRooms() {
  try {
    await AsyncStorage.removeItem(KEY);
  } catch (e) {
    console.log('Reset rooms error:', e.message);
  }
  return DEFAULT_ROOMS;
}
