import { View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

const C = {
  primary: '#3DBB6A', bg: '#F4FAF6', card: '#fff',
  border: '#DFF0E6', text: '#1A1A1A', sub: '#666',
  orange: '#F07B3F',
};

const STATUS = /** @type {any} */({
  sent: { label: 'Илгээсэн', color: '#4BA3D3', bg: '#EAF5FC', step: 0 },
  reviewing: { label: 'Хянагдаж байна', color: '#F5A623', bg: '#FEF8EA', step: 1 },
  inprogress: { label: 'Шийдвэрлэх явцад', color: C.orange, bg: '#FEF0E8', step: 2 },
  resolved: { label: 'Шийдвэрлэгдсэн', color: C.primary, bg: '#E8F8EE', step: 3 },
});

const STEPS = ['Илгээсэн', 'Хянагдаж байна', 'Шийдвэрлэх явцад', 'Шийдвэрлэгдсэн'];

const REQUESTS = [
  {
    id: 1, title: 'Гудамжны гэрэл асахгүй байна',
    cat: 'Дэд бүтэц', date: '2026-05-05', status: 'inprogress',
    desc: '15-р байрны өмнөх гудамжны гэрэл 3 хоног асахгүй байна.',
  },
  {
    id: 2, title: 'Хог цуглуулга алдагдсан',
    cat: 'Цэвэрлэгээ', date: '2026-05-03', status: 'resolved',
    desc: 'Энэ долоо хоног хог цуглуулсангүй.',
  },
  {
    id: 3, title: 'Зам дээрх нүх',
    cat: 'Дэд бүтэц', date: '2026-04-28', status: 'reviewing',
    desc: 'Гол замд том нүх үүссэн байна.',
  },
];

const CAT_COLOR = {
  'Дэд бүтэц': '#888',
  'Цэвэрлэгээ': C.primary,
  'Үйлчилгээ': '#4BA3D3',
};

export default function RequestsScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={C.primary} />

      <View style={s.header}>
        <View>
          <Text style={s.headerTitle}>Миний хүсэлт</Text>
          <Text style={s.headerSub}>Илгээсэн хүсэлтүүдээ хянах</Text>
        </View>
        <TouchableOpacity style={s.addBtn} onPress={() => router.push('/request-new')}>
          <Ionicons name="add" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView style={s.list} contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
        {REQUESTS.map((req) => {
          const st = STATUS[req.status];
          const catColor = CAT_COLOR[req.cat] || '#888';
          return (
            <TouchableOpacity key={req.id} style={s.card} activeOpacity={0.9}>
              {/* Top row */}
              <View style={s.cardTop}>
                <View style={[s.catTag, { backgroundColor: catColor + '20' }]}>
                  <Text style={[s.catTxt, { color: catColor }]}>{req.cat}</Text>
                </View>
                <View style={[s.statusTag, { backgroundColor: st.bg }]}>
                  <Text style={[s.statusTxt, { color: st.color }]}>{st.label}</Text>
                </View>
              </View>

              <Text style={s.cardTitle}>{req.title}</Text>
              <Text style={s.cardDate}>{req.date}</Text>
              <Text style={s.cardDesc} numberOfLines={2}>{req.desc}</Text>

              {/* Progress steps */}
              <View style={s.stepsWrap}>
                {STEPS.map((step, i) => {
                  const done = i <= st.step;
                  const active = i === st.step;
                  return (
                    <View key={i} style={s.stepCol}>
                      <View style={[s.stepDot, done && s.stepDotDone, active && s.stepDotActive]}>
                        {done && <Ionicons name="checkmark" size={10} color="#fff" />}
                      </View>
                      {i < STEPS.length - 1 && (
                        <View style={[s.stepLine, i < st.step && s.stepLineDone]} />
                      )}
                      <Text style={[s.stepLabel, done && s.stepLabelDone]} numberOfLines={2}>
                        {step}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.primary },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16,
  },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 2 },
  addBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.25)', justifyContent: 'center', alignItems: 'center',
  },

  list: { flex: 1, backgroundColor: C.bg },
  card: {
    backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: C.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  cardTop: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  catTag: { borderRadius: 7, paddingHorizontal: 9, paddingVertical: 3 },
  catTxt: { fontSize: 11, fontWeight: '600' },
  statusTag: { borderRadius: 7, paddingHorizontal: 9, paddingVertical: 3 },
  statusTxt: { fontSize: 11, fontWeight: '600' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: C.text, marginBottom: 3 },
  cardDate: { fontSize: 11.5, color: C.sub, marginBottom: 6 },
  cardDesc: { fontSize: 13, color: C.sub, lineHeight: 18, marginBottom: 14 },

  stepsWrap: { flexDirection: 'row', alignItems: 'flex-start' },
  stepCol: { flex: 1, alignItems: 'center', position: 'relative' },
  stepDot: {
    width: 20, height: 20, borderRadius: 10, borderWidth: 2,
    borderColor: '#ddd', backgroundColor: '#fff',
    justifyContent: 'center', alignItems: 'center', zIndex: 1,
  },
  stepDotDone: { borderColor: C.primary, backgroundColor: C.primary },
  stepDotActive: { borderColor: C.orange, backgroundColor: C.orange },
  stepLine: {
    position: 'absolute', top: 9, left: '50%', right: '-50%',
    height: 2, backgroundColor: '#ddd',
  },
  stepLineDone: { backgroundColor: C.primary },
  stepLabel: { fontSize: 10, color: '#aaa', textAlign: 'center', marginTop: 5, lineHeight: 13 },
  stepLabelDone: { color: C.primary },
});
