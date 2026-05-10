import { View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { useMemo } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppSettings } from '../../context/AppSettingsContext';

const C = {
  primary: '#3DBB6A', bg: '#F4FAF6', card: '#fff',
  border: '#DFF0E6', text: '#1A1A1A', sub: '#666',
};

const POSTS = [
  {
    id: 1, tag: 'Анхааруулга', tagColor: '#E8824F', tagBg: '#FEF0E8',
    date: '2026-05-08',
    title: 'Ус тасрах хуваарь',
    desc: 'Маргааш 10:00 - 20:00 цагийн хооронд шугамын засвартай тул хуйтэн ус тур хязгаарлана.',
    cat: 'Ус тасрах', catColor: '#4BA3D3', catIcon: 'water-outline',
    borderColor: '#4BA3D3',
  },
  {
    id: 2, tag: 'Яaралтай', tagColor: '#E53935', tagBg: '#FEEAEA',
    date: '2026-05-08',
    title: 'Цахилгааны хязгаарлалт',
    desc: 'Өнөөдөр 14:00 - 18:00 цагт 3-р хороолол орчмид цахилгаан тасарна.',
    cat: 'Тог тасрах', catColor: '#F5A623', catIcon: 'flash-outline',
    borderColor: '#F5A623',
  },
  {
    id: 3, tag: 'Мэдэгдэл', tagColor: '#555', tagBg: '#F0F0F0',
    date: '2026-05-07',
    title: 'Хорооны товийн ажлын цаг',
    desc: 'Энэ долоо хоног басан гарагт хорооны төв 17:00 цагт хаагдана.',
    cat: 'Бусад', catColor: '#888', catIcon: 'ellipsis-horizontal-outline',
    borderColor: '#aaa',
  },
  {
    id: 4, tag: 'Дахивар', tagColor: '#3DBB6A', tagBg: '#E8F8EE',
    date: '2026-05-07',
    title: 'Шинэ дахивар хүлээн авах цэг',
    desc: 'Хорооны төвийн ойролцоо дахивар хүлээн авах цэг шинээр нээгдлээ.',
    cat: 'Дахивар цуглуулга', catColor: '#3DBB6A', catIcon: 'leaf-outline',
    borderColor: '#3DBB6A',
  },
];

export default function WorkerNewsScreen() {
  const { colors, fontScale, currentUser, tr } = useAppSettings();
  const theme = useMemo(() => ({ ...C, ...colors }), [colors]);
  const s = useMemo(() => createStyles(theme, fontScale), [theme, fontScale]);
  const locationLabel = [currentUser?.district, currentUser?.khoroo].filter(Boolean).join(' • ') || 'Таны хороо';

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={theme.primary} />
      <View style={s.header}>
        <Text style={s.headerTitle}>{tr('Миний нийтлэлүүд')}</Text>
        <Text style={s.headerSub}>{locationLabel}</Text>
      </View>
      <ScrollView style={s.list} contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
        {POSTS.map((post) => (
          <TouchableOpacity key={post.id} style={[s.card, { borderLeftColor: post.borderColor }]} activeOpacity={0.9}>
            <View style={s.cardTop}>
              <View style={[s.tag, { backgroundColor: post.tagBg }]}>
                <Text style={[s.tagTxt, { color: post.tagColor }]}>{tr(post.tag)}</Text>
              </View>
              <View style={s.dateRow}>
                <Ionicons name="calendar-outline" size={12} color={theme.sub} />
                <Text style={s.dateTxt}> {post.date}</Text>
              </View>
            </View>
            <Text style={s.cardTitle}>{tr(post.title)}</Text>
            <Text style={s.cardDesc} numberOfLines={2}>{tr(post.desc)}</Text>
            <View style={s.cardBottom}>
              <Ionicons name={post.catIcon} size={13} color={post.catColor} />
              <Text style={[s.catTxt, { color: post.catColor }]}> {tr(post.cat)}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(C, scale) {
  return StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.primary },
  header: {
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16,
  },
  headerTitle: { color: '#fff', fontSize: 20 * scale, fontWeight: '700' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13 * scale, marginTop: 2 },
  list: { flex: 1, backgroundColor: C.bg },
  card: {
    backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 12,
    borderWidth: 1, borderColor: C.border, borderLeftWidth: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  tag: { borderRadius: 6, paddingHorizontal: 9, paddingVertical: 3 },
  tagTxt: { fontSize: 11 * scale, fontWeight: '600' },
  dateRow: { flexDirection: 'row', alignItems: 'center' },
  dateTxt: { fontSize: 11.5 * scale, color: C.sub },
  cardTitle: { fontSize: 15 * scale, fontWeight: '700', color: C.text, marginBottom: 5 },
  cardDesc: { fontSize: 13 * scale, color: C.sub, lineHeight: 18 * scale, marginBottom: 10 },
  cardBottom: { flexDirection: 'row', alignItems: 'center' },
  catTxt: { fontSize: 12 * scale, fontWeight: '500' },
  });
}
