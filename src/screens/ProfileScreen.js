import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { common, colors } from '../theme';

// Placeholder student. Will come from the login (Authentication) later.
const user = {
  name: 'Kean Ide',
  program: 'BSIT - 3rd Year',
  email: 'student@adssu.edu.ph',
};

function Row({ title, subtitle, onPress, right }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}
    >
      <View style={{ flex: 1 }}>
        <Text style={common.cardTitle}>{title}</Text>
        <Text style={common.muted}>{subtitle}</Text>
      </View>
      {right ? <Text style={{ color: colors.primary, fontWeight: 'bold' }}>{right}</Text> : onPress ? <Text style={common.muted}>›</Text> : null}
    </TouchableOpacity>
  );
}

export default function ProfileScreen({ navigation }) {
  return (
    <ScrollView style={common.screen}>
      <View style={[common.card, { backgroundColor: colors.dark }]}>
        <Text style={[common.title, { color: '#fff' }]}>My Profile & Account</Text>
        <Text style={{ color: '#d1fae5' }}>Verified ADSSU Housing Student Account</Text>
      </View>

      <View style={common.card}>
        <Text style={common.title}>{user.name}</Text>
        <Text style={[common.text, { color: colors.primary, fontWeight: 'bold' }]}>{user.program}</Text>
        <Text style={common.muted}>{user.email}</Text>

        <View style={{ marginTop: 12 }}>
          <Text style={common.cardTitle}>ADSSU COR Document</Text>
          <Text style={common.muted}>No COR image attached yet</Text>
        </View>
      </View>

      <Text style={[common.muted, { marginBottom: 6, fontWeight: 'bold' }]}>HOUSING ACTIVITY</Text>
      <View style={common.card}>
        <Row
          title="Saved Boarding Houses"
          subtitle="Quickly view bookmarked dorms & spaces"
          onPress={() => navigation.navigate('Saved')}
        />
        <Row
          title="Landlord Messages"
          subtitle="Official inquiries with verified Bunawan owners"
          onPress={() => navigation.navigate('Messages')}
        />
      </View>

      <Text style={[common.muted, { marginBottom: 6, fontWeight: 'bold' }]}>PREFERENCES & APP</Text>
      <View style={common.card}>
        <Row
          title="Notifications"
          subtitle="Rent reminders, replies & LGU alerts"
          onPress={() => navigation.navigate('Settings')}
        />
        <Row title="Campus Preference" subtitle="Target distance calculations to Bunawan" right="ADSSU Bunawan" />
        <Row
          title="Help Center & FAQ"
          subtitle="LGU verification guidelines & student rights"
          onPress={() =>
            Alert.alert('Help Center', 'Only LGU-verified boarding houses are listed. Contact the landlord through Chat before paying anything.')
          }
        />
      </View>

      <TouchableOpacity
        style={[common.buttonOutline, { borderColor: '#b91c1c' }]}
        onPress={() => navigation.getParent()?.replace('Login')}
      >
        <Text style={[common.buttonOutlineText, { color: '#b91c1c' }]}>LOG OUT</Text>
      </TouchableOpacity>
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}
