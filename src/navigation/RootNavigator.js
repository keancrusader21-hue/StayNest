import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import ExploreScreen from '../screens/ExploreScreen';
import MyBHScreen from '../screens/MyBHScreen';
import CampusMapScreen from '../screens/CampusMapScreen';
import SavedScreen from '../screens/SavedScreen';
import MessagesScreen from '../screens/MessagesScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';
import LoginScreen from '../screens/LoginScreen';
import HouseDetailsScreen from '../screens/HouseDetailsScreen';
import ChatScreen from '../screens/ChatScreen';
import LandlordRoomsScreen from '../screens/LandlordRoomsScreen';
import ReserveScreen from '../screens/ReserveScreen';


import {
  LandlordOverview,
  LandlordBookings,
  LandlordChat,
  LandlordEarnings,
  LandlordSettings,
} from '../screens/LandlordScreens';
import {
  AdminQueue,
  AdminLandlords,
  AdminStudents,
  AdminHouses,
  AdminLedger,
  AdminAccount,
} from '../screens/AdminScreens';
import { colors, tabBarStyle } from '../theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const ICONS = {
  Explore: 'compass-outline',
  MyBH: 'home-outline',
  Map: 'location-outline',
  Saved: 'heart-outline',
  Messages: 'chatbubble-outline',
  Profile: 'person-outline',
};

const LANDLORD_ICONS = {
  Overview: 'home-outline',
  Bookings: 'people-outline',
  Rooms: 'layers-outline',
  LChat: 'chatbubble-outline',
  Earnings: 'cash-outline',
  LSettings: 'settings-outline',
};

function LandlordTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.dark },
        headerTintColor: '#fff',
        tabBarActiveTintColor: colors.primary, tabBarStyle,
        tabBarLabelStyle: { fontSize: 11 },
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={LANDLORD_ICONS[route.name]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Overview" component={LandlordOverview} options={{ title: 'Landlord Hub', tabBarLabel: 'Overview' }} />
      <Tab.Screen name="Bookings" component={LandlordBookings} options={{ title: 'Bookings', tabBarLabel: 'Bookings' }} />
      <Tab.Screen name="Rooms" component={LandlordRoomsScreen} options={{ title: 'Rooms', tabBarLabel: 'Rooms' }} />
      <Tab.Screen name="LChat" component={LandlordChat} options={{ title: 'Chat', tabBarLabel: 'Chat' }} />
      <Tab.Screen name="Earnings" component={LandlordEarnings} options={{ title: 'Earnings' }} />
      <Tab.Screen name="LSettings" component={LandlordSettings} options={{ title: 'Settings', tabBarLabel: 'Settings' }} />
    </Tab.Navigator>
  );
}

const ADMIN_ICONS = {
  Queue: 'shield-checkmark-outline',
  Landlords: 'business-outline',
  Students: 'school-outline',
  Houses: 'home-outline',
  Ledger: 'receipt-outline',
  Account: 'person-circle-outline',
};

function AdminTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route, navigation }) => ({
        headerStyle: { backgroundColor: colors.dark },
        headerTintColor: '#fff',
        tabBarActiveTintColor: colors.primary, tabBarStyle,
        tabBarLabelStyle: { fontSize: 11 },
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={ADMIN_ICONS[route.name]} size={size} color={color} />
        ),
        headerRight: () => (
          <Ionicons
            name="log-out-outline"
            size={24}
            color="#fff"
            style={{ marginRight: 14 }}
            onPress={() =>
              navigation.getParent()?.reset({ index: 0, routes: [{ name: 'Login' }] })
            }
          />
        ),
      })}
    >
      <Tab.Screen name="Queue" component={AdminQueue} options={{ title: 'Admin Console', tabBarLabel: 'Queue' }} />
      <Tab.Screen name="Landlords" component={AdminLandlords} />
      <Tab.Screen name="Students" component={AdminStudents} />
      <Tab.Screen name="Houses" component={AdminHouses} />
      <Tab.Screen name="Ledger" component={AdminLedger} />
      <Tab.Screen name="Account" component={AdminAccount} />
    </Tab.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.dark },
        headerTintColor: '#fff',
        tabBarActiveTintColor: colors.primary, tabBarStyle,
        tabBarLabelStyle: { fontSize: 11 },
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={ICONS[route.name]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Explore" component={ExploreScreen} options={{ title: 'StayNest', tabBarLabel: 'Explore' }} />
      <Tab.Screen name="MyBH" component={MyBHScreen} options={{ title: 'My Boarding House', tabBarLabel: 'My BH' }} />
      <Tab.Screen name="Map" component={CampusMapScreen} options={{ title: 'Campus Map', tabBarLabel: 'Map' }} />
      <Tab.Screen name="Saved" component={SavedScreen} options={{ title: 'Saved', tabBarLabel: 'Saved' }} />
      <Tab.Screen name="Messages" component={MessagesScreen} options={{ title: 'Chat', tabBarLabel: 'Chat' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'My Profile', tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerStyle: { backgroundColor: colors.dark },
          headerTintColor: '#fff',
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Sign In' }} />
        <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen name="LandlordMain" component={LandlordTabs} options={{ headerShown: false }} />
        <Stack.Screen name="AdminMain" component={AdminTabs} options={{ headerShown: false }} />
        <Stack.Screen name="HouseDetails" component={HouseDetailsScreen} options={{ title: 'House Details' }} />
        <Stack.Screen name="Reserve" component={ReserveScreen} options={{ title: 'Reserve a Room' }} />
        <Stack.Screen name="Chat" component={ChatScreen} options={{ title: 'Chat Owner' }} />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
