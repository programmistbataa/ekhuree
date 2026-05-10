import { View, Text, ScrollView, TouchableOpacity, StyleSheet, TextInput, StatusBar } from 'react-native';
import { useMemo, useState } from 'react';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppSettings } from '../../context/AppSettingsContext';

const C = {
  primary: '#3DBB6A', bg: '#F4FAF6', card: '#fff',
  border: '#DFF0E6', text: '#1A1A1A', sub: '#666',
  water: '#4BA3D3', elec: '#F5A623', recycle: '#3DBB6A',
  urgent: '#E53935', other: '#888',
};

const CATS = ['Бүгд', 'Цахилгаан', 'Ус', 'Дахивар', 'Бусад'];

const CAT_STYLE = {
  Ус: { bg: '#EAF5FC', color: C.water, icon: 'water-outline' },
  Цахилгаан: { bg: '#FEF8EA', color: C.elec, icon: 'flash-outline' },
  Дахивар: { bg: '#E8F8EE', color: C.recycle, icon: 'recycle' },
  'Хорооны мэдээлэл': { bg: '#F0F0F0', color: C.other, icon: 'megaphone-outline' },
  Бусад: { bg: '#F0F0F0', color: C.other, icon: 'ellipsis-horizontal-circle-outline' },
};

const NEWS = [
  {
    id: 1, cat: 'Ус', urgent: false, date: '2026-05-08',
    title: 'Ус тасрах хуваарь',
    desc: 'Маргааш 10:00 - 18:00 цагийн хооронд шугамын засвартай тул хүйтэн ус түр хязгаарлана.',
  },
  {
    id: 2, cat: 'Цахилгаан', urgent: true, date: '2026-05-08',
    title: 'Цахилгааны хязгаарлалт',
    desc: 'Өнөөдөр 14:00 - 16:00 цаг 3-р хороолол орчимд цахилгаан тасарна.',
  },
  {
    id: 3, cat: 'Бусад', urgent: false, date: '2026-05-07',
    title: 'Хорооны төвийн ажлын цаг',
    desc: 'Энэ долоо хоног баасан гарагт хорооны төв 17:00 цагт хаагдана.',
  },
  {
    id: 4, cat: 'Дахивар', urgent: false, date: '2026-05-07',
    title: 'Шинэ дахивар хүлээн авах цаг',
    desc: 'Хорооны төвийн ойролцоо дахивар хүлээн авах цаг шинээр нээгдлээ.',
  },
  {
    id: 5, cat: 'Хорооны мэдээлэл', urgent: false, date: '2026-05-06',
    title: 'Хаврын цэвэрлэгээний аян',
    desc: 'Жил бүрийн уламжлалт цэвэрлэгээний ажилд оролцохыг урьж байна.',
  },
];

export default function NewsScreen() {
  const [activeCat, setActiveCat] = useState('Бүгд');
  const [search, setSearch] = useState('');
  const { colors, fontScale, currentUser, tr } = useAppSettings();
  const theme = useMemo(() => ({ ...C, ...colors }), [colors]);
  const s = useMemo(() => createStyles(theme, fontScale), [theme, fontScale]);
  const locationLabel = [currentUser?.district, currentUser?.khoroo].filter(Boolean).join(' • ') || 'Таны хороо';

  const filtered = NEWS.filter((n) => {
    const matchCat = activeCat === 'Бүгд' || n.cat === activeCat;
    const matchSearch = n.title.includes(search) || n.desc.includes(search);
    return matchCat && matchSearch;
  });

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={theme.primary} />

      {/* Header */}
      <View style={s.header}>
        <View>
          <Text style={s.headerTitle}>{tr('Мэдээ & Зар')}</Text>
          <Text style={s.headerSub}>{locationLabel}</Text>
        </View>
      </View>

      {/* Search */}
      <View style={s.searchWrap}>
        <Ionicons name="search-outline" size={16} color={theme.sub} style={{ marginRight: 8 }} />
        <TextInput
          style={s.searchInput}
          placeholder={tr('Мэдээ хайх...')}
          placeholderTextColor={theme.sub}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Category tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.catScroll} contentContainerStyle={s.catContent}>
        {CATS.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[s.catChip, activeCat === cat && s.catChipOn]}
            onPress={() => setActiveCat(cat)}
          >
            <Text style={[s.catTxt, activeCat === cat && s.catTxtOn]}>{tr(cat)}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* News list */}
      <ScrollView style={s.list} contentContainerStyle={{ padding: 16, paddingTop: 8 }} showsVerticalScrollIndicator={false}>
        {filtered.map((item) => {
          const cs = CAT_STYLE[item.cat] || CAT_STYLE['Бусад'];
          return (
            <TouchableOpacity key={item.id} style={s.card} activeOpacity={0.85}>
              <View style={s.cardTop}>
                <View style={[s.iconCircle, { backgroundColor: cs.bg }]}>
                  {item.cat === 'Дахивар'
                    ? <MaterialCommunityIcons name="recycle" size={20} color={cs.color} />
                    : <Ionicons name={cs.icon} size={20} color={cs.color} />}
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <View style={s.badgeRow}>
                    <View style={[s.catBadge, { backgroundColor: cs.bg }]}>
                      <Text style={[s.catBadgeTxt, { color: cs.color }]}>{tr(item.cat)}</Text>
                    </View>
                    {item.urgent && (
                      <View style={s.urgentBadge}>
                        <Ionicons name="alert-circle" size={11} color={theme.urgent} />
                        <Text style={s.urgentTxt}>{tr('Яаралтай')}</Text>
                      </View>
                    )}
                    <Text style={s.date}>{item.date}</Text>
                  </View>
                  <Text style={s.cardTitle}>{tr(item.title)}</Text>
                  <Text style={s.cardDesc} numberOfLines={2}>{tr(item.desc)}</Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(C, scale) {
  return StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.primary },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  headerTitle: { color: '#fff', fontSize: 20 * scale, fontWeight: '700' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13 * scale, marginTop: 2 },

  searchWrap: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.card,
    marginHorizontal: 16, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10,
    marginBottom: 10, borderWidth: 1, borderColor: C.border,
  },
  searchInput: { flex: 1, fontSize: 14 * scale, color: C.text },

  catScroll: { backgroundColor: C.primary, maxHeight: 48 },
  catContent: { paddingHorizontal: 14, paddingBottom: 10, gap: 8, alignItems: 'center' },
  catChip: {
    paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  catChipOn: { backgroundColor: C.card },
  catTxt: { fontSize: 13 * scale, color: 'rgba(255,255,255,0.9)', fontWeight: '500' },
  catTxtOn: { color: C.primary, fontWeight: '700' },

  list: { flex: 1, backgroundColor: C.bg },
  card: {
    backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: C.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  cardTop: { flexDirection: 'row' },
  iconCircle: { width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center' },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 5, flexWrap: 'wrap' },
  catBadge: { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  catBadgeTxt: { fontSize: 11 * scale, fontWeight: '600' },
  urgentBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: '#FEECEB', borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2,
  },
  urgentTxt: { fontSize: 11 * scale, color: C.urgent, fontWeight: '600' },
  date: { fontSize: 11 * scale, color: C.sub, marginLeft: 'auto' },
  cardTitle: { fontSize: 14 * scale, fontWeight: '600', color: C.text, marginBottom: 4 },
  cardDesc: { fontSize: 12.5 * scale, color: C.sub, lineHeight: 18 * scale },
  });
}
