import { View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

const C = {
  primary: '#3DBB6A', bg: '#F4FAF6', card: '#fff',
  border: '#DFF0E6', text: '#1A1A1A', sub: '#666',
};

const ALL_REQUESTS = [
  {
    id: 1, name: 'Б. Дорж', initial: 'Б',
    status: 'pending',
    cat: 'Дэд бүтэц', catColor: '#888',
    title: 'Гудамжны гэрэл асахгүй байна',
    desc: '15-р байрны өмнөх гудамжны гэрэл 3 хоног асахгүй байна.',
    date: '2026-05-08',
  },
  {
    id: 2, name: 'Э. Болд', initial: 'Э',
    status: 'pending',
    cat: 'Цэвэрлэгээ', catColor: '#3DBB6A',
    title: 'Хог цуглуулга алдагдсан',
    desc: 'Энэ долоо хоног төлөгдсөн өдөртэй ч хог цуглуулсангүй.',
    date: '2026-05-07',
  },
  {
    id: 3, name: 'О. Ганбат', initial: 'О',
    status: 'resolved',
    cat: 'Үйлчилгээ', catColor: '#4BA3D3',
    title: 'Усны дарал сул',
    desc: 'Манай байрны ус сул урсаж байна.',
    date: '2026-05-06',
  },
  {
    id: 4, name: 'Ц. Хэрлэн', initial: 'Ц',
    status: 'resolved',
    cat: 'Цэвэрлэгээ', catColor: '#3DBB6A',
    title: 'Чимээ шуугианы гомдол',
    desc: '4-р байрны оршин суугч орой болон шөнийн цагт чимээ гаргаж байна.',
    date: '2026-05-05',
  },
];

const FILTERS = [
  { key: 'all', label: 'Бүгд' },
  { key: 'pending', label: 'Шийдэгүй' },
  { key: 'resolved', label: 'Шийдвэрлэгдсэн' },
];

export default function WorkerRequestsScreen() {
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all' ? ALL_REQUESTS : ALL_REQUESTS.filter((r) => r.status === filter);

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={C.primary} />
      <View style={s.header}>
        <Text style={s.headerTitle}>Хүсэлт & гомдол</Text>
        <Text style={s.headerSub}>Иргэдийн ирүүлсэн хүсэлтийг хариуцах</Text>
      </View>

      <View style={s.filterWrap}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[s.filterBtn, filter === f.key && s.filterBtnOn]}
            onPress={() => setFilter(f.key)}
            activeOpacity={0.8}
          >
            <Text style={[s.filterTxt, filter === f.key && s.filterTxtOn]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={s.list} contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
        {filtered.map((req) => {
          const isPending = req.status === 'pending';
          return (
            <TouchableOpacity key={req.id} style={s.card} activeOpacity={0.9}>
              <View style={s.cardTop}>
                <View style={s.avatarRow}>
                  <View style={s.avatar}>
                    <Text style={s.avatarTxt}>{req.initial}</Text>
                  </View>
                  <Text style={s.nameText}>{req.name}</Text>
                </View>
                <View style={[s.statusBadge, { backgroundColor: isPending ? '#FEF0E8' : '#E8F8EE' }]}>
                  <Text style={[s.statusTxt, { color: isPending ? '#E8824F' : C.primary }]}>
                    {isPending ? 'Шийдэгүй' : 'Шийдвэрлэгдсэн'}
                  </Text>
                </View>
              </View>
              <View style={s.catRow}>
                <View style={[s.catTag, { backgroundColor: req.catColor + '20' }]}>
                  <Text style={[s.catTxt, { color: req.catColor }]}>{req.cat}</Text>
                </View>
              </View>
              <Text style={s.cardTitle}>{req.title}</Text>
              <Text style={s.cardDesc} numberOfLines={2}>{req.desc}</Text>
              <Text style={s.cardDate}>{req.date}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.primary },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 2 },

  filterWrap: {
    flexDirection: 'row', backgroundColor: '#fff',
    paddingHorizontal: 16, paddingVertical: 10, gap: 8,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  filterBtn: {
    paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20,
    backgroundColor: '#F0F0F0',
  },
  filterBtnOn: { backgroundColor: C.primary },
  filterTxt: { fontSize: 13, color: C.sub, fontWeight: '500' },
  filterTxtOn: { color: '#fff', fontWeight: '600' },

  list: { flex: 1, backgroundColor: C.bg },
  card: {
    backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 12,
    borderWidth: 1, borderColor: C.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: '#E8F8EE',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarTxt: { fontSize: 14, fontWeight: '700', color: C.primary },
  nameText: { fontSize: 13, fontWeight: '600', color: C.text },
  statusBadge: { borderRadius: 7, paddingHorizontal: 9, paddingVertical: 3 },
  statusTxt: { fontSize: 11, fontWeight: '600' },
  catRow: { marginBottom: 6 },
  catTag: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start' },
  catTxt: { fontSize: 11, fontWeight: '600' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: C.text, marginBottom: 4 },
  cardDesc: { fontSize: 13, color: C.sub, lineHeight: 18, marginBottom: 8 },
  cardDate: { fontSize: 11.5, color: '#aaa' },
});
