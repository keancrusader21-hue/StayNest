import { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, FlatList, Dimensions } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { houses } from '../data/houses';
import { coords, CAMPUS } from '../data/coords';
import { formatPeso } from '../data/photos';
import HousePhoto from '../components/HousePhoto';
import { colors } from '../theme';

const SORT_KEY = 'staynest:mapSort';
const SORTS = {
  nearest: { label: 'Nearest', fn: (a, b) => a.distanceKm - b.distanceKm },
  cheapest: { label: 'Cheapest', fn: (a, b) => a.price - b.price },
};

const { width } = Dimensions.get('window');
const CARD_W = Math.round(width * 0.78);
const GAP = 12;
const shadow = {
  shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 4,
};

function Chip({ label, active, onPress, icon }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[{
        flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8,
        borderRadius: 20, marginRight: 8, backgroundColor: active ? colors.primary : '#fff',
      }, shadow]}
    >
      {icon && <Ionicons name={icon} size={14} color={active ? '#fff' : colors.primary} style={{ marginRight: 4 }} />}
      <Text style={{ fontWeight: '700', fontSize: 13, color: active ? '#fff' : colors.primary }}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function CampusMapScreen({ navigation }) {
  const [sort, setSort] = useState('nearest');
  const [selectedId, setSelectedId] = useState(null);
  const mapRef = useRef(null);
  const listRef = useRef(null);

  // READ saved sort choice
  useEffect(() => {
    AsyncStorage.getItem(SORT_KEY)
      .then((v) => v && SORTS[v] && setSort(v))
      .catch((e) => console.log('Load sort error:', e.message));
  }, []);

  // CREATE / UPDATE sort choice
  const changeSort = (next) => {
    setSort(next);
    AsyncStorage.setItem(SORT_KEY, next).catch((e) => console.log('Save sort error:', e.message));
  };
  // DELETE sort choice
  const resetSort = () => {
    setSort('nearest');
    AsyncStorage.removeItem(SORT_KEY).catch((e) => console.log('Reset sort error:', e.message));
  };

  const list = [...houses].sort(SORTS[sort].fn);
  const allPoints = [CAMPUS, ...Object.values(coords)];

  const select = (h, scrollList) => {
    setSelectedId(h.id);
    const c = coords[h.id];
    if (c && mapRef.current) {
      mapRef.current.animateToRegion(
        { latitude: c.latitude - 0.0018, longitude: c.longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 },
        450
      );
    }
    if (scrollList) {
      const index = list.findIndex((x) => x.id === h.id);
      if (index >= 0) listRef.current?.scrollToIndex({ index, animated: true });
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        initialRegion={{ ...CAMPUS, latitudeDelta: 0.04, longitudeDelta: 0.04 }}
        onMapReady={() =>
          mapRef.current?.fitToCoordinates(allPoints, {
            edgePadding: { top: 70, right: 40, bottom: 250, left: 40 },
            animated: false,
          })
        }
      >
        <Marker coordinate={CAMPUS} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false}>
          <View style={[{
            width: 38, height: 38, borderRadius: 19, backgroundColor: '#1d4ed8',
            alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#fff',
          }, shadow]}>
            <Ionicons name="school" size={18} color="#fff" />
          </View>
        </Marker>

        {houses.map((h) => {
          if (!coords[h.id]) return null;
          const active = selectedId === h.id;
          return (
            <Marker
              key={`${h.id}-${active}`}
              coordinate={coords[h.id]}
              anchor={{ x: 0.5, y: 1 }}
              tracksViewChanges={false}
              onPress={() => select(h, true)}
            >
              <View style={{ alignItems: 'center' }}>
                <View style={[{
                  backgroundColor: active ? colors.dark : '#fff', borderRadius: 14,
                  paddingHorizontal: 9, paddingVertical: 5, borderWidth: 2,
                  borderColor: active ? '#fff' : colors.primary,
                }, shadow]}>
                  <Text style={{ fontWeight: '800', fontSize: 12, color: active ? '#fff' : colors.primary }}>
                    {formatPeso(h.price)}
                  </Text>
                </View>
                <View style={{
                  width: 0, height: 0, borderLeftWidth: 5, borderRightWidth: 5, borderTopWidth: 7,
                  borderLeftColor: 'transparent', borderRightColor: 'transparent',
                  borderTopColor: active ? colors.dark : colors.primary,
                }} />
              </View>
            </Marker>
          );
        })}
      </MapView>

      {/* Sort chips (floating on the map) */}
      <View style={{ position: 'absolute', top: 12, left: 12, right: 12, flexDirection: 'row' }}>
        <Chip label="Nearest" icon="walk-outline" active={sort === 'nearest'} onPress={() => changeSort('nearest')} />
        <Chip label="Cheapest" icon="pricetag-outline" active={sort === 'cheapest'} onPress={() => changeSort('cheapest')} />
        <Chip label="Reset" icon="refresh-outline" active={false} onPress={resetSort} />
      </View>

      {/* House cards (swipe sideways) */}
      <FlatList
        ref={listRef}
        data={list}
        keyExtractor={(h) => h.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_W + GAP}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: 12 }}
        style={{ position: 'absolute', bottom: 12, left: 0, right: 0 }}
        getItemLayout={(_, index) => ({ length: CARD_W + GAP, offset: (CARD_W + GAP) * index, index })}
        renderItem={({ item }) => {
          const active = selectedId === item.id;
          return (
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => select(item, false)}
              style={[{
                width: CARD_W, marginRight: GAP, backgroundColor: '#fff', borderRadius: 16, padding: 10,
                borderWidth: 2, borderColor: active ? colors.primary : 'transparent',
              }, shadow]}
            >
              <View style={{ flexDirection: 'row' }}>
                <View style={{ width: 84 }}>
                  <HousePhoto house={item} height={84} />
                </View>
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text numberOfLines={2} style={{ fontWeight: '800', fontSize: 14, color: colors.text }}>
                    {item.name}
                  </Text>
                  <Text style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>
                    {item.walk} to campus gate
                  </Text>
                  <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 15, marginTop: 4 }}>
                    {formatPeso(item.price)}/month
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => navigation.navigate('HouseDetails', { house: item })}
                style={{ marginTop: 10, backgroundColor: colors.primary, borderRadius: 10, paddingVertical: 8, alignItems: 'center' }}
              >
                <Text style={{ color: '#fff', fontWeight: '700' }}>View details</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}
