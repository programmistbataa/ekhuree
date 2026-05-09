import { View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

const C = {
  primary: '#3DBB6A',
  primaryDark: '#2A9D5A',
  orange: '#F07B3F',
  bg: '#EDF7F1',
  card: '#fff',
  border: '#DFF0E6',
  text: '#1A1A1A',
  sub: '#666',
  water: '#4BA3D3',
  elec: '#F5A623',
  recycle: '#3DBB6A',
};

const SCHEDULE = [
  {
    id: 1, icon: 'water-outline', iconColor: C.water, iconBg: '#EAF5FC',
    title: 'Ус тасрах хуваарь', status: 'Төлөвлөсөн',
    date: '2026-05-10', time: '06:00 - 12:00',
    location: '2-р хороо, 15-20-р байр', type: 'Шугам сулжааний засвар',
  },
  {
    id: 2, icon: 'flash-outline', iconColor: C.elec, iconBg: '#FEF8EA',
    title: 'Тог тасрах хуваарь', status: 'Төлөвлөсөн',
    date: '2026-05-12', time: '09:00 - 14:00',
    location: '2-р хороо, бүх байр', type: 'Цахилгаан шугамын үзлэг',
  },
];

const NEWS = [
  {
    id: 1, cat: 'Дахивар', catColor: C.recycle, date: '2026-05-08',
    title: 'Шинэ дахивар хүлээн авах цаг нээгдлээ',
    desc: 'Хорооны төвийн ойролцоо дахивар хүлээн авах цаг шинээр нээгдлээ.',
  },
  {
    id: 2, cat: 'Хорооны мэдээлэл', catColor: '#888', date: '2026-05-07',
    title: 'Хаврын цэвэрлэгээний аян',
    desc: 'Жил бүрийн уламжлалт цэвэрлэгээний ажилд оролцохыг урьж байна.',
  },
];

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={C.primary} />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Green header */}
        <View style={s.header}>
          <View>
            <Text style={s.greet}>Сайн байна уу 🌟</Text>
            <Text style={s.name}>Д. Энжин</Text>
          </View>
          <TouchableOpacity style={s.requestBtn} onPress={() => router.push('/request-new')}>
            <Ionicons name="add" size={16} color="#fff" />
            <Text style={s.requestBtnTxt}>Хүсэлт гаргах</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={s.statsRow}>
          {[
            { icon: 'newspaper-outline', val: '12 шинэ', label: 'Мэдээ' },
            { icon: 'recycle', val: '45.5 кг', label: 'Дахивар', material: true },
            { icon: 'document-text-outline', val: '2 идэвхтэй', label: 'Хүсэлт' },
          ].map((item, i) => (
            <View key={i} style={s.statCard}>
              {item.material
                ? <MaterialCommunityIcons name={item.icon} size={22} color={C.primary} />
                : <Ionicons name={item.icon} size={22} color={C.primary} />}
              <Text style={s.statVal}>{item.val}</Text>
              <Text style={s.statLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        <View style={s.body}>
          {/* Schedule */}
          <View style={s.section}>
            <Text style={s.sectionTitle}>Тасалдлын хуваарь</Text>
            {SCHEDULE.map((item) => (
              <View key={item.id} style={s.schedCard}>
                <View style={s.schedTop}>
                  <View style={[s.schedIcon, { backgroundColor: item.iconBg }]}>
                    <Ionicons name={item.icon} size={20} color={item.iconColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.schedTitle}>{item.title}</Text>
                  </View>
                  <View style={s.badge}>
                    <Text style={s.badgeTxt}>{item.status}</Text>
                  </View>
                </View>
                <View style={s.schedInfo}>
                  <Row icon="time-outline" text={`${item.date}  ${item.time}`} />
                  <Row icon="location-outline" text={item.location} />
                  <Row icon="information-circle-outline" text={item.type} />
                </View>
              </View>
            ))}
          </View>

          {/* News */}
          <View style={s.section}>
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>Сүүлийн мэдээ</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/news')}>
                <Text style={s.seeAll}>Бүгд ›</Text>
              </TouchableOpacity>
            </View>
            {NEWS.map((item) => (
              <View key={item.id} style={s.newsCard}>
                <View style={s.newsTop}>
                  <View style={[s.newsCat, { backgroundColor: item.catColor + '20' }]}>
                    <Text style={[s.newsCatTxt, { color: item.catColor }]}>{item.cat}</Text>
                  </View>
                  <Text style={s.newsDate}>{item.date}</Text>
                </View>
                <Text style={s.newsTitle}>{item.title}</Text>
                <Text style={s.newsDesc} numberOfLines={2}>{item.desc}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ icon, text }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
      <Ionicons name={icon} size={13} color="#999" style={{ marginRight: 5 }} />
      <Text style={{ fontSize: 12, color: '#666' }}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.primary },
  header: {
    backgroundColor: C.primary, flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20,
  },
  greet: { color: 'rgba(255,255,255,0.85)', fontSize: 13 },
  name: { color: '#fff', fontSize: 22, fontWeight: '700', marginTop: 2 },
  requestBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.orange,
    paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, gap: 5,
  },
  requestBtnTxt: { color: '#fff', fontSize: 13, fontWeight: '600' },

  statsRow: {
    flexDirection: 'row', backgroundColor: C.primary,
    paddingHorizontal: 16, paddingBottom: 16, gap: 10,
  },
  statCard: {
    flex: 1, backgroundColor: '#fff', borderRadius: 14, paddingVertical: 14,
    alignItems: 'center', gap: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3,
  },
  statVal: { fontSize: 14, fontWeight: '700', color: C.text },
  statLabel: { fontSize: 11, color: C.sub },

  body: { backgroundColor: '#F4FAF6', flex: 1, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 24 },

  section: { marginBottom: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: C.text, marginBottom: 10 },
  seeAll: { fontSize: 13, color: C.primary, fontWeight: '600' },

  schedCard: {
    backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: C.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  schedTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  schedIcon: { width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  schedTitle: { fontSize: 14, fontWeight: '600', color: C.text, flex: 1 },
  schedInfo: { marginLeft: 48 },
  badge: { backgroundColor: '#E8F8EE', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  badgeTxt: { fontSize: 11, color: C.primary, fontWeight: '600' },

  newsCard: {
    backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: C.border,
  },
  newsTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  newsCat: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  newsCatTxt: { fontSize: 11, fontWeight: '600' },
  newsDate: { fontSize: 11, color: C.sub },
  newsTitle: { fontSize: 14, fontWeight: '600', color: C.text, marginBottom: 4 },
  newsDesc: { fontSize: 12.5, color: C.sub, lineHeight: 18 },
});
