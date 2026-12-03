import { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Modal,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { houses } from '../data/houses';
import { formatPeso } from '../data/photos';
import HousePhoto from '../components/HousePhoto';
import { common, colors } from '../theme';

// Looks for a word in the amenities and description of a house
function has(h, text) {
  return (h.amenities.join(' ') + ' ' + h.description).toLowerCase().includes(text);
}

const QUICK = [
  { key: 'all', label: 'All Houses', test: () => true },
  { key: 'under', label: 'Under ₱1,500', test: (h) => h.price < 1500 },
  { key: 'km', label: 'Within 1 km', test: (h) => h.distanceKm <= 1 },
  { key: 'water', label: '24/7 Water', test: (h) => has(h, '24/7 water') },
  { key: 'flood', label: 'Low Flood', test: (h) => has(h, 'low flood') },
  { key: 'wifi', label: 'Free Wi-Fi', test: (h) => has(h, 'wi-fi') },
  { key: 'curfew', label: 'Curfew 10 PM', test: (h) => has(h, '10:00 pm') },
];

const BARANGAYS = ['All', 'Poblacion', 'San Jose', 'San Teodoro', 'Libertad', 'Consuelo'];
const DISTANCES = [
  { label: 'Any', km: null },
  { label: '≤ 500 m', km: 0.5 },
  { label: '≤ 1 km', km: 1 },
  { label: '≤ 2 km', km: 2 },
];
const ROOM_TYPES = ['Any', 'Bedspacer', 'Shared room', 'Private room'];
const RENT_OPTIONS = [1000, 1500, 2000, 3000, 5000];
const AMENITY_FILTERS = [
  { key: 'wifi', label: 'Free Wi-Fi', text: 'wi-fi' },
  { key: 'cr', label: 'Private CR', text: 'private cr' },
  { key: 'water', label: '24/7 Water', text: '24/7 water' },
  { key: 'cooking', label: 'Cooking Allowed', text: 'cooking' },
];

const DEFAULT_FILTERS = {
  maxRent: 5000,
  barangay: 'All',
  km: null,
  roomType: 'Any',
  amenities: [],
  vacantOnly: false,
};

function Pill({ label, active, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 18,
        marginRight: 8,
        marginBottom: 8,
        backgroundColor: active ? colors.primary : colors.card,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <Text style={{ color: active ? '#fff' : colors.text, fontSize: 13 }}>{label}</Text>
    </TouchableOpacity>
  );
}

function Tag({ text, bg, color }) {
  return (
    <View
      style={{
        backgroundColor: bg,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        marginRight: 6,
        marginBottom: 6,
      }}
    >
      <Text style={{ fontSize: 11, color }}>{text}</Text>
    </View>
  );
}

export default function ExploreScreen({ navigation }) {
  const [search, setSearch] = useState('');
  const [quickKey, setQuickKey] = useState('all');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [draft, setDraft] = useState(DEFAULT_FILTERS);
  const [modalOpen, setModalOpen] = useState(false);

  const quick = QUICK.find((q) => q.key === quickKey);
  const q = search.trim().toLowerCase();

  const results = houses
    .filter(quick.test)
    .filter((h) => h.price <= filters.maxRent)
    .filter((h) => filters.barangay === 'All' || h.barangay === filters.barangay)
    .filter((h) => filters.km === null || h.distanceKm <= filters.km)
    .filter((h) => filters.roomType === 'Any' || h.roomType === filters.roomType)
    .filter((h) =>
      filters.amenities.every((k) => has(h, AMENITY_FILTERS.find((a) => a.key === k).text))
    )
    .filter((h) => !filters.vacantOnly || h.slots > 0)
    .filter(
      (h) =>
        !q ||
        h.name.toLowerCase().includes(q) ||
        h.address.toLowerCase().includes(q) ||
        h.landlord.toLowerCase().includes(q) ||
        h.room.toLowerCase().includes(q)
    );

  const vacantCount = houses.filter((h) => h.slots > 0).length;
  const activeCount =
    (filters.maxRent !== 5000 ? 1 : 0) +
    (filters.barangay !== 'All' ? 1 : 0) +
    (filters.km !== null ? 1 : 0) +
    (filters.roomType !== 'Any' ? 1 : 0) +
    filters.amenities.length +
    (filters.vacantOnly ? 1 : 0);
  const anyFilter = activeCount > 0 || quickKey !== 'all';

  const openModal = () => {
    setDraft(filters);
    setModalOpen(true);
  };
  const applyFilters = () => {
    setFilters(draft);
    setModalOpen(false);
  };
  const clearAll = () => {
    setFilters(DEFAULT_FILTERS);
    setDraft(DEFAULT_FILTERS);
    setQuickKey('all');
  };
  const toggleAmenity = (key) =>
    setDraft((d) => ({
      ...d,
      amenities: d.amenities.includes(key)
        ? d.amenities.filter((a) => a !== key)
        : [...d.amenities, key],
    }));

  const header = (
    <View>
      <TextInput
        placeholder="Search house name, barangay, room type, or landlord"
        value={search}
        onChangeText={setSearch}
        style={{
          backgroundColor: colors.card,
          padding: 12,
          borderRadius: 10,
          borderWidth: 1,
          borderColor: colors.border,
          marginBottom: 10,
        }}
      />

      <View style={{ flexDirection: 'row', marginBottom: 10 }}>
        <TouchableOpacity style={[common.buttonOutline, { flex: 1, marginTop: 0, marginRight: 8 }]} onPress={openModal}>
          <Text style={common.buttonOutlineText}>
            Filter Criteria{activeCount > 0 ? ` (${activeCount})` : ''}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[common.button, { flex: 1, marginTop: 0 }]}
          onPress={() => navigation.navigate('Map')}
        >
          <Text style={common.buttonText}>Open Map</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 6 }}>
        {QUICK.map((c) => (
          <Pill key={c.key} label={c.label} active={quickKey === c.key} onPress={() => setQuickKey(c.key)} />
        ))}
      </ScrollView>

      <Text style={[common.title, { marginTop: 6 }]}>Verified Student Boarding Houses</Text>
      <Text style={[common.muted, { marginBottom: 6 }]}>
        {vacantCount} With Vacancy · {houses.length} Listed
      </Text>
      <Text style={[common.muted, { marginBottom: 8 }]}>
        Showing {results.length} · Zero Broker Markup · Direct Landlord Rates
      </Text>
      {anyFilter && (
        <TouchableOpacity onPress={clearAll} style={{ marginBottom: 10 }}>
          <Text style={{ color: '#b91c1c', fontWeight: 'bold' }}>✕ Clear All Filters</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={common.screen}>
      <FlatList
        data={results}
        keyExtractor={(h) => h.id}
        ListHeaderComponent={header}
        ListEmptyComponent={<Text style={common.muted}>No boarding house matches your filters.</Text>}
        renderItem={({ item }) => {
          const full = item.slots === 0;
          return (
            <View style={common.card}>
              <HousePhoto house={item} style={{ marginBottom: 10 }} />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 4 }}>
                {item.verified && <Tag text="LGU VERIFIED" bg="#d1fae5" color={colors.primary} />}
                {item.featured && <Tag text="FEATURED" bg="#fef3c7" color="#b45309" />}
                {full && <Tag text="FULLY OCCUPIED" bg="#fee2e2" color="#b91c1c" />}
              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={[common.cardTitle, { flex: 1, paddingRight: 8 }]}>{item.name}</Text>
                <Text style={common.text}>★ {item.rating} ({item.reviews})</Text>
              </View>
              <Text style={common.muted}>{item.address}</Text>
              <Text style={[common.muted, { marginTop: 4 }]} numberOfLines={2}>{item.description}</Text>

              <Text style={[common.text, { marginTop: 8, fontWeight: 'bold' }]}>{formatPeso(item.price)}/month</Text>
              <Text style={common.muted}>{item.distanceKm} km · {item.walk}</Text>

              <View
                style={{
                  marginTop: 8,
                  padding: 10,
                  borderRadius: 10,
                  backgroundColor: full ? '#fef2f2' : '#ecfdf5',
                }}
              >
                <Text style={{ fontWeight: 'bold', color: full ? '#b91c1c' : colors.text }}>{item.room}</Text>
                <Text style={{ color: full ? '#b91c1c' : colors.primary }}>
                  {full
                    ? `Fully Occupied (${item.totalRooms}/${item.totalRooms} Taken)`
                    : `${item.slots} of ${item.totalRooms} Rooms Vacant`}
                </Text>
              </View>

              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
                {item.amenities.map((a) => (
                  <Tag key={a} text={a} bg={colors.bg} color={colors.text} />
                ))}
              </View>

              <Text style={common.muted}>{item.landlord} · {item.replies}</Text>

              <View style={{ flexDirection: 'row', marginTop: 6 }}>
                <TouchableOpacity
                  style={[common.buttonOutline, { flex: 1, marginRight: 8 }]}
                  onPress={() => navigation.navigate('HouseDetails', { house: item })}
                >
                  <Text style={common.buttonOutlineText}>View Rules & Rooms</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[common.button, { flex: 1 }]}
                  onPress={() => navigation.navigate('Chat', { house: item })}
                >
                  <Text style={common.buttonText}>Chat Owner</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      <Modal visible={modalOpen} animationType="slide" onRequestClose={() => setModalOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 }}>
            <View style={{ flex: 1 }}>
              <Text style={common.title}>Filter Boarding Houses</Text>
              <Text style={common.muted}>Narrow down matches around ADSSU Bunawan Campus</Text>
            </View>
            <TouchableOpacity onPress={() => setDraft(DEFAULT_FILTERS)}>
              <Text style={{ color: '#b91c1c', fontWeight: 'bold' }}>Reset All</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={{ paddingHorizontal: 16 }}>
            <Text style={common.cardTitle}>Maximum Rent (PHP / month)</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
              {RENT_OPTIONS.map((r) => (
                <Pill
                  key={r}
                  label={`₱${r.toLocaleString()}`}
                  active={draft.maxRent === r}
                  onPress={() => setDraft((d) => ({ ...d, maxRent: r }))}
                />
              ))}
            </View>

            <Text style={[common.cardTitle, { marginTop: 12 }]}>Bunawan Barangay</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
              {BARANGAYS.map((b) => (
                <Pill
                  key={b}
                  label={b === 'All' ? 'All Barangays' : b}
                  active={draft.barangay === b}
                  onPress={() => setDraft((d) => ({ ...d, barangay: b }))}
                />
              ))}
            </View>

            <Text style={[common.cardTitle, { marginTop: 12 }]}>Distance to ADSSU Campus</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
              {DISTANCES.map((d) => (
                <Pill
                  key={d.label}
                  label={d.label}
                  active={draft.km === d.km}
                  onPress={() => setDraft((x) => ({ ...x, km: d.km }))}
                />
              ))}
            </View>

            <Text style={[common.cardTitle, { marginTop: 12 }]}>Room Type</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
              {ROOM_TYPES.map((r) => (
                <Pill
                  key={r}
                  label={r}
                  active={draft.roomType === r}
                  onPress={() => setDraft((d) => ({ ...d, roomType: r }))}
                />
              ))}
            </View>

            <Text style={[common.cardTitle, { marginTop: 12 }]}>Amenities (optional)</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
              {AMENITY_FILTERS.map((a) => (
                <Pill
                  key={a.key}
                  label={a.label}
                  active={draft.amenities.includes(a.key)}
                  onPress={() => toggleAmenity(a.key)}
                />
              ))}
            </View>

            <View style={[common.card, { flexDirection: 'row', alignItems: 'center', marginTop: 12 }]}>
              <View style={{ flex: 1 }}>
                <Text style={common.cardTitle}>Only show houses with vacant rooms</Text>
                <Text style={common.muted}>Hide properties marked Fully Occupied</Text>
              </View>
              <Switch
                value={draft.vacantOnly}
                onValueChange={(v) => setDraft((d) => ({ ...d, vacantOnly: v }))}
              />
            </View>
            <View style={{ height: 16 }} />
          </ScrollView>

          <View style={{ padding: 16 }}>
            <TouchableOpacity style={[common.button, { marginTop: 0 }]} onPress={applyFilters}>
              <Text style={common.buttonText}>✓ Apply Filters</Text>
            </TouchableOpacity>
            <TouchableOpacity style={common.buttonOutline} onPress={() => setModalOpen(false)}>
              <Text style={common.buttonOutlineText}>Close</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}
