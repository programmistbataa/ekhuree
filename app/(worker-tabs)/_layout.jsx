import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import { useAppSettings } from '../../context/AppSettingsContext';

export default function WorkerTabsLayout() {
  const { colors, darkMode, tr } = useAppSettings();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: darkMode ? '#8FA297' : '#999',
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          height: 68,
          paddingBottom: 14,
          paddingTop: 4,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
      }}
    >
      <Tabs.Screen
        name="news"
        options={{
          title: tr('Мэдээ'),
          tabBarIcon: ({ color }) => <Ionicons name="newspaper-outline" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="requests"
        options={{
          title: tr('Хүсэлт'),
          tabBarIcon: ({ color }) => <Ionicons name="clipboard-outline" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="post"
        options={{
          title: tr('Оруулах'),
          tabBarIcon: () => (
            <View style={{
              width: 50, height: 50, borderRadius: 25,
              backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center',
              marginBottom: 16, elevation: 5,
              shadowColor: colors.primary, shadowOffset: { width: 0, height: 3 },
              shadowOpacity: 0.4, shadowRadius: 5,
            }}>
              <Ionicons name="add" size={28} color="#fff" />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: tr('Профайл'),
          tabBarIcon: ({ color }) => <Ionicons name="person-outline" size={22} color={color} />,
        }}
      />
    </Tabs>
  );
}
