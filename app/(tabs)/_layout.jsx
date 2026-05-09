import { Tabs } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const PRIMARY = '#3DBB6A';

function TabIcon({ name, color, size, isMaterial }) {
  if (isMaterial) return <MaterialCommunityIcons name={name} size={size} color={color} />;
  return <Ionicons name={name} size={size} color={color} />;
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: PRIMARY,
        tabBarInactiveTintColor: '#AAAAAA',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#E8F5EC',
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Нүүр',
          tabBarIcon: ({ color, size }) => <TabIcon name="home-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="news"
        options={{
          title: 'Мэдээ',
          tabBarIcon: ({ color, size }) => <TabIcon name="newspaper-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="recycling"
        options={{
          title: 'Дахивар',
          tabBarIcon: ({ color, size }) => <TabIcon name="recycle" size={size} color={color} isMaterial />,
        }}
      />
      <Tabs.Screen
        name="requests"
        options={{
          title: 'Хүсэлт',
          tabBarIcon: ({ color, size }) => <TabIcon name="document-text-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Профайл',
          tabBarIcon: ({ color, size }) => <TabIcon name="person-outline" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
