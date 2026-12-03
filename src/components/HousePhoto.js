import { View, Text, Image } from 'react-native';
import { photos } from '../data/photos';

const TONES = ['#0f766e', '#15803d', '#b45309', '#1d4ed8', '#7c3aed', '#be123c', '#0e7490', '#4d7c0f', '#a16207', '#475569'];

function initials(name = '') {
  return name
    .replace(/Boarding House|Residence|Dorm|Inn|Haven|Heritage|Scholars/gi, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

export default function HousePhoto({ house, height = 120, style }) {
  const src = photos[house.id];
  if (src) {
    return <Image source={src} style={[{ width: '100%', height, borderRadius: 10 }, style]} resizeMode="cover" />;
  }
  const tone = TONES[(parseInt(house.id, 10) || 0) % TONES.length];
  return (
    <View style={[{
      height, borderRadius: 10, backgroundColor: tone,
      alignItems: 'center', justifyContent: 'center',
    }, style]}>
      <Text style={{ color: '#fff', fontSize: 34, fontWeight: '800', opacity: 0.9 }}>{initials(house.name)}</Text>
      <Text style={{ color: '#fff', fontSize: 11, opacity: 0.8, marginTop: 2 }}>Photo coming soon</Text>
    </View>
  );
}
