import { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, FlatList } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { houses } from '../data/houses';
import { coords, CAMPUS } from '../data/coords';
import { formatPeso } from '../data/photos';
import { common, colors } from '../theme';

const SORT_KEY = 'staynest:mapSort';
const SORTS = {
  nearest: { label: 'Nearest first', fn: (a, b) => a.distanceKm - b.distanceKm },
  cheapest: { label: 'Cheapest first', fn: (a, b) => a.price - b.price },
};

export default function CampusMapScreen({ navigation }) {
  const [sort, setSort] = useState('nearest');
  const mapRef = useRef(null);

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

  const focus = (h) => {
    const c = coords[h.id];
    if (c && mapRef.current) {
      mapRef.current.animateToRegion({ ...c, latitudeDelta: 0.006, longitudeDelta: 0.006 }, 500);
    }
  };

  return (
    <View style={common.screen}>
      <MapView
        ref={mapRef}
        style={{ height: 280, borderRadius: 12 }}
        initialRegion={{ ...CAMPUS, latitudeDelta: 0.04, longitudeDelta: 0.04 }}
        onMapReady={() =>
          mapRef.current?.fitToCoordinates(allPoints, {
            edgePadding: { top: 40, right: 40, bottom: 40, left: 40 },
            animated: false,
          })
        }
      >
        <Marker coordinate={CAMPUS} title="ADSSU Bunawan Campus" pinColor="blue" />
        {houses.map((h) =>
          coords[h.id] ? (
            <Marker
              key={h.id}
              coordinate={coords[h.id]}
              title={h.name}
              description={`${formatPeso(h.price)}/month · ${h.walk}`}
              onCalloutPress={() => navigation.navigate('HouseDetails', { house: h })}
            />
          ) : null
        )}
      </MapView>
      <Text style={[common.muted, { marginVertical: 6 }]}>
        Pins are approximate locations (demo). Tap a pin, then its label, to open the house.
      </Text>

      <View style={{ flexDirection: 'row', marginBottom: 8 }}>
        <TouchableOpacity
          style={[common.buttonOutline, { flex: 1, marginRight: 6 }]}
          onPress={() => changeSort(sort === 'nearest' ? 'cheapest' : 'nearest')}
        >
          <Text style={common.buttonOutlineText}>Sort: {SORTS[sort].label}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[common.buttonOutline, { flex: 1 }]} onPress={resetSort}>
          <Text style={common.buttonOutlineText}>Reset sort choice</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={list}
        keyExtractor={(h) => h.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={common.card} onPress={() => focus(item)}>
            <Text style={common.cardTitle}>{item.name}</Text>
            <Text style={common.muted}>
              {item.walk} to campus gate · {formatPeso(item.price)}/month
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
