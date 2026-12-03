import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../lib/auth-context';

import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterParticipantScreen } from '../screens/auth/RegisterParticipantScreen';
import { ParticipantHomeScreen } from '../screens/participant/ParticipantHomeScreen';
import { ScanQRScreen } from '../screens/participant/ScanQRScreen';
import { GPSCheckInScreen } from '../screens/participant/GPSCheckInScreen';
import { PINCheckInScreen } from '../screens/participant/PINCheckInScreen';
import { ParticipantGroupsScreen } from '../screens/participant/ParticipantGroupsScreen';
import { ParticipantHistoryScreen } from '../screens/participant/ParticipantHistoryScreen';
import { ParticipantNotificationsScreen } from '../screens/participant/ParticipantNotificationsScreen';
import { ParticipantProfileScreen } from '../screens/participant/ParticipantProfileScreen';

const AuthStack = createNativeStackNavigator();
const ParticipantStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function ParticipantTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#2563EB',
        tabBarInactiveTintColor: '#64748B',
        tabBarStyle: {
          borderTopColor: '#E2E8F0',
          backgroundColor: '#FFFFFF',
          height: 60,
          paddingBottom: 6,
          paddingTop: 6,
        },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            Home: 'home-outline',
            ScanQR: 'qr-code-outline',
            Groups: 'school-outline',
            History: 'calendar-outline',
            Profile: 'person-outline',
          };
          return <Ionicons name={icons[route.name] || 'ellipse-outline'} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={ParticipantHomeScreen} />
      <Tab.Screen name="ScanQR" component={ScanQRScreen} options={{ title: 'Scan QR' }} />
      <Tab.Screen name="Groups" component={ParticipantGroupsScreen} />
      <Tab.Screen name="History" component={ParticipantHistoryScreen} />
      <Tab.Screen name="Profile" component={ParticipantProfileScreen} />
    </Tab.Navigator>
  );
}

function ParticipantNavigator() {
  return (
    <ParticipantStack.Navigator>
      <ParticipantStack.Screen
        name="Tabs"
        component={ParticipantTabs}
        options={{ headerShown: false }}
      />
      <ParticipantStack.Screen
        name="GPSCheckIn"
        component={GPSCheckInScreen}
        options={{ title: 'GPS Check-In' }}
      />
      <ParticipantStack.Screen
        name="PINCheckIn"
        component={PINCheckInScreen}
        options={{ title: 'PIN Code Check-In' }}
      />
      <ParticipantStack.Screen
        name="Notifications"
        component={ParticipantNotificationsScreen}
        options={{ title: 'Notifications' }}
      />
    </ParticipantStack.Navigator>
  );
}

function TakerPlaceholderScreen() {
  const { user, logout } = useAuth();
  return (
    <View style={styles.center}>
      <Text style={styles.title}>Attendance Taker Mobile</Text>
      <Text style={styles.sub}>
        Signed in as {user?.full_name} ({user?.email}). The Attendance Taker mobile workspace will be added in the next cycle.
      </Text>
      <TouchableOpacity style={styles.btn} onPress={logout}>
        <Text style={styles.btnText}>Sign Out</Text>
      </TouchableOpacity>
    </View>
  );
}

export function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!user ? (
        <AuthStack.Navigator screenOptions={{ headerShown: false }}>
          <AuthStack.Screen name="Login" component={LoginScreen} />
          <AuthStack.Screen name="RegisterParticipant" component={RegisterParticipantScreen} />
        </AuthStack.Navigator>
      ) : user.role === 'participant' ? (
        <ParticipantNavigator />
      ) : (
        <TakerPlaceholderScreen />
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#F8FAFC', gap: 12 },
  title: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
  sub: { fontSize: 13, color: '#64748B', textAlign: 'center', lineHeight: 20 },
  btn: { backgroundColor: '#2563EB', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, marginTop: 8 },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
