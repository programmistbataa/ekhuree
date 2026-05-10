import { View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { useEffect, useMemo, useState } from 'react';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAppSettings } from '../../context/AppSettingsContext';
import { apiGet } from '../../services/api';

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
  const { colors, fontScale, currentUser, tr } = useAppSettings();
  const [requests, setRequests] = useState([]);
  const theme = useMemo(() => ({ ...C, ...colors }), [colors]);
  const s = useMemo(() => createStyles(theme, fontScale), [theme, fontScale]);
  const displayName = currentUser?.fullName?.trim() || 'Хэрэглэгч';
  const userDistrict = currentUser?.district || 'Таны дүүрэг';
  const userKhoroo = currentUser?.khoroo || 'Таны хороо';
  const activeRequests = requests.filter((item) => item.status !== 'resolved').length;
  const stats = [
    { icon: 'newspaper-outline', val: `${NEWS.length} ${tr('шинэ')}`, label: tr('Мэдээ') },
    { icon: 'recycle', val: '0 кг', label: tr('Дахивар'), material: true },
    { icon: 'document-text-outline', val: `${activeRequests} ${tr('идэвхтэй')}`, label: tr('Хүсэлт') },
  ];
  const schedule = SCHEDULE.map((item) => ({
    ...item,
    location: item.id === 1
      ? `${userKhoroo}, засварын бүс`
      : `${userDistrict} • ${userKhoroo}`,
  }));

  useEffect(() => {
    let alive = true;

    async function loadRequests() {
      if (!currentUser?._id) {
        setRequests([]);
        return;
      }

      try {
        const data = await apiGet(`/api/requests?createdBy=${encodeURIComponent(currentUser._id)}`);
        if (alive) {
          setRequests(data);
        }
      } catch (_error) {
        if (alive) {
          setRequests([]);
        }
      }
    }

    loadRequests();
    const timer = setInterval(loadRequests, 5000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [currentUser?._id]);

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={theme.primary} />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Green header */}
        <View style={s.header}>
          <View>
            <Text style={s.greet}>{tr('Сайн байна уу 🌟')}</Text>
            <Text style={s.name}>{displayName}</Text>
          </View>
          <TouchableOpacity style={s.requestBtn} onPress={() => router.push('/request-new')}>
            <Ionicons name="add" size={16} color="#fff" />
            <Text style={s.requestBtnTxt}>{tr('Хүсэлт гаргах')}</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={s.statsRow}>
          {stats.map((item, i) => (
            <View key={i} style={s.statCard}>
              {item.material
                ? <MaterialCommunityIcons name={item.icon} size={22} color={theme.primary} />
                : <Ionicons name={item.icon} size={22} color={theme.primary} />}
              <Text style={s.statVal}>{item.val}</Text>
              <Text style={s.statLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        <View style={s.body}>
          {/* Schedule */}
          <View style={s.section}>
            <Text style={s.sectionTitle}>{tr('Тасалдлын хуваарь')}</Text>
            {schedule.map((item) => (
              <View key={item.id} style={s.schedCard}>
                <View style={s.schedTop}>
                  <View style={[s.schedIcon, { backgroundColor: item.iconBg }]}>
                    <Ionicons name={item.icon} size={20} color={item.iconColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.schedTitle}>{tr(item.title)}</Text>
                  </View>
                  <View style={s.badge}>
                    <Text style={s.badgeTxt}>{tr(item.status)}</Text>
                  </View>
                </View>
                <View style={s.schedInfo}>
                  <Row icon="time-outline" text={`${item.date}  ${item.time}`} colors={theme} scale={fontScale} />
                  <Row icon="location-outline" text={item.location} colors={theme} scale={fontScale} />
                  <Row icon="information-circle-outline" text={tr(item.type)} colors={theme} scale={fontScale} />
                </View>
              </View>
            ))}
          </View>

          {/* News */}
          <View style={s.section}>
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>{tr('Сүүлийн мэдээ')}</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/news')}>
                <Text style={s.seeAll}>{tr('Бүгд ›')}</Text>
              </TouchableOpacity>
            </View>
            {NEWS.map((item) => (
              <View key={item.id} style={s.newsCard}>
                <View style={s.newsTop}>
                  <View style={[s.newsCat, { backgroundColor: item.catColor + '20' }]}>
                    <Text style={[s.newsCatTxt, { color: item.catColor }]}>{tr(item.cat)}</Text>
                  </View>
                  <Text style={s.newsDate}>{item.date}</Text>
                </View>
                <Text style={s.newsTitle}>{tr(item.title)}</Text>
                <Text style={s.newsDesc} numberOfLines={2}>{tr(item.desc)}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ icon, text, colors, scale }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
      <Ionicons name={icon} size={13} color={colors.sub} style={{ marginRight: 5 }} />
      <Text style={{ fontSize: 12 * scale, color: colors.sub }}>{text}</Text>
    </View>
  );
}

function createStyles(C, scale) {
  return StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.primary },
  header: {
    backgroundColor: C.primary, flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20,
  },
  greet: { color: 'rgba(255,255,255,0.85)', fontSize: 13 * scale },
  name: { color: '#fff', fontSize: 22 * scale, fontWeight: '700', marginTop: 2 },
  requestBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.orange,
    paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, gap: 5,
  },
  requestBtnTxt: { color: '#fff', fontSize: 13 * scale, fontWeight: '600' },

  statsRow: {
    flexDirection: 'row', backgroundColor: C.primary,
    paddingHorizontal: 16, paddingBottom: 16, gap: 10,
  },
  statCard: {
    flex: 1, backgroundColor: C.card, borderRadius: 14, paddingVertical: 14,
    alignItems: 'center', gap: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3,
  },
  statVal: { fontSize: 14 * scale, fontWeight: '700', color: C.text },
  statLabel: { fontSize: 11 * scale, color: C.sub },

  body: { backgroundColor: C.bg, flex: 1, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 24 },

  section: { marginBottom: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 16 * scale, fontWeight: '700', color: C.text, marginBottom: 10 },
  seeAll: { fontSize: 13 * scale, color: C.primary, fontWeight: '600' },

  schedCard: {
    backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: C.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  schedTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  schedIcon: { width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  schedTitle: { fontSize: 14 * scale, fontWeight: '600', color: C.text, flex: 1 },
  schedInfo: { marginLeft: 48 },
  badge: { backgroundColor: C.soft, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  badgeTxt: { fontSize: 11 * scale, color: C.primary, fontWeight: '600' },

  newsCard: {
    backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: C.border,
  },
  newsTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  newsCat: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  newsCatTxt: { fontSize: 11, fontWeight: '600' },
  newsDate: { fontSize: 11 * scale, color: C.sub },
  newsTitle: { fontSize: 14 * scale, fontWeight: '600', color: C.text, marginBottom: 4 },
  newsDesc: { fontSize: 12.5 * scale, color: C.sub, lineHeight: 18 * scale },
  });
}
