import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../lib/auth-context';
import { ThemeColors, useTheme } from '../lib/theme-context';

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

import { TakerDashboardScreen } from '../screens/taker/TakerDashboardScreen';
import { TakerGroupsScreen } from '../screens/taker/TakerGroupsScreen';
import { TakerGroupDetailScreen } from '../screens/taker/TakerGroupDetailScreen';
import { TakerSessionsScreen } from '../screens/taker/TakerSessionsScreen';
import { TakerSessionDetailScreen } from '../screens/taker/TakerSessionDetailScreen';
import { TakerParticipantsScreen } from '../screens/taker/TakerParticipantsScreen';
import { TakerReportsScreen } from '../screens/taker/TakerReportsScreen';
import { TakerProfileScreen } from '../screens/taker/TakerProfileScreen';

const AuthStack = createNativeStackNavigator();
const ParticipantStack = createNativeStackNavigator();
const TakerStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function createTabScreenOptions(
  iconMap: Record<string, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap }>,
  bottomInset: number,
  colors: ThemeColors
) {
  const bottomPad = Math.max(bottomInset, 12);
  return ({ route }: any) => ({
    headerShown: false,
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.textMuted,
    tabBarLabelStyle: {
      fontSize: 11,
      fontWeight: '700' as const,
      marginTop: 2,
    },
    tabBarIconStyle: {
      width: 52,
      height: 32,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    tabBarStyle: {
      backgroundColor: colors.tabBg,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      height: 62 + bottomPad,
      paddingTop: 8,
      paddingBottom: bottomPad,
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 10,
    },
    tabBarIcon: ({ focused, color }: { focused: boolean; color: string }) => {
      const entry = iconMap[route.name] || { active: 'ellipse', inactive: 'ellipse-outline' };
      return (
        <View
          pointerEvents="none"
          style={[
            styles.iconPill,
            focused && { backgroundColor: colors.primarySoft },
          ]}
        >
          <Ionicons
            name={focused ? entry.active : entry.inactive}
            size={21}
            color={color}
          />
        </View>
      );
    },
  });
}

const PARTICIPANT_ICONS: Record<string, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap }> = {
  Home: { active: 'home', inactive: 'home-outline' },
  ScanQR: { active: 'qr-code', inactive: 'qr-code-outline' },
  Groups: { active: 'school', inactive: 'school-outline' },
  History: { active: 'calendar', inactive: 'calendar-outline' },
  Profile: { active: 'person', inactive: 'person-outline' },
};

const TAKER_ICONS: Record<string, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap }> = {
  Dashboard: { active: 'grid', inactive: 'grid-outline' },
  Groups: { active: 'layers', inactive: 'layers-outline' },
  Sessions: { active: 'calendar', inactive: 'calendar-outline' },
  Students: { active: 'people', inactive: 'people-outline' },
  Reports: { active: 'bar-chart', inactive: 'bar-chart-outline' },
};

function ParticipantTabs() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  return (
    <Tab.Navigator screenOptions={createTabScreenOptions(PARTICIPANT_ICONS, insets.bottom, colors)}>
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

function TakerTabs() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  return (
    <Tab.Navigator screenOptions={createTabScreenOptions(TAKER_ICONS, insets.bottom, colors)}>
      <Tab.Screen name="Dashboard" component={TakerDashboardScreen} />
      <Tab.Screen name="Groups" component={TakerGroupsScreen} />
      <Tab.Screen name="Sessions" component={TakerSessionsScreen} />
      <Tab.Screen name="Students" component={TakerParticipantsScreen} />
      <Tab.Screen name="Reports" component={TakerReportsScreen} />
    </Tab.Navigator>
  );
}

function TakerNavigator() {
  return (
    <TakerStack.Navigator>
      <TakerStack.Screen
        name="TakerTabs"
        component={TakerTabs}
        options={{ headerShown: false }}
      />
      <TakerStack.Screen
        name="TakerGroupDetail"
        component={TakerGroupDetailScreen}
        options={{ title: 'Group Details' }}
      />
      <TakerStack.Screen
        name="TakerSessionDetail"
        component={TakerSessionDetailScreen}
        options={{ title: 'Session Control' }}
      />
      <TakerStack.Screen
        name="TakerProfile"
        component={TakerProfileScreen}
        options={{ title: 'Profile & Organization' }}
      />
      <TakerStack.Screen
        name="Notifications"
        component={ParticipantNotificationsScreen}
        options={{ title: 'Notifications' }}
      />
    </TakerStack.Navigator>
  );
}

export function RootNavigator() {
  const { user, loading } = useAuth();
  const { isDark, colors } = useTheme();

  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.bg,
      card: colors.card,
      text: colors.text,
      border: colors.border,
      primary: colors.primary,
    },
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      {!user ? (
        <AuthStack.Navigator screenOptions={{ headerShown: false }}>
          <AuthStack.Screen name="Login" component={LoginScreen} />
          <AuthStack.Screen name="RegisterParticipant" component={RegisterParticipantScreen} />
        </AuthStack.Navigator>
      ) : user.role === 'participant' ? (
        <ParticipantNavigator />
      ) : (
        <TakerNavigator />
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
  iconPill: {
    width: 46,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillActive: {
    backgroundColor: '#EFF6FF',
  },
});
