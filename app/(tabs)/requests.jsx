import { Alert, Image, View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { useEffect, useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAppSettings } from '../../context/AppSettingsContext';
import { apiGet } from '../../services/api';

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

const CAT_COLOR = {
  'Дэд бүтэц': '#888',
  'Цэвэрлэгээ': C.primary,
  'Үйлчилгээ': '#4BA3D3',
};

export default function RequestsScreen() {
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const { colors, fontScale, currentUser, tr } = useAppSettings();
  const theme = useMemo(() => ({ ...C, ...colors }), [colors]);
  const s = useMemo(() => createStyles(theme, fontScale), [theme, fontScale]);

  async function loadRequests({ quiet = false } = {}) {
    if (!currentUser?._id) {
      setRequests([]);
      return;
    }

    try {
      const data = await apiGet(`/api/requests?createdBy=${encodeURIComponent(currentUser._id)}`);
      setRequests(data);
    } catch (error) {
      if (!quiet) {
        Alert.alert(tr('Хүсэлт ачаалж чадсангүй'), error.message);
      }
    }
  }

  useEffect(() => {
    loadRequests();
    const timer = setInterval(() => loadRequests({ quiet: true }), 5000);
    return () => clearInterval(timer);
  }, [currentUser?._id]);

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={theme.primary} />

      <View style={s.header}>
        <View>
          <Text style={s.headerTitle}>{tr('Миний хүсэлт')}</Text>
          <Text style={s.headerSub}>{tr('Илгээсэн хүсэлтүүдээ хянах')}</Text>
        </View>
        <TouchableOpacity style={s.addBtn} onPress={() => router.push('/request-new')}>
          <Ionicons name="add" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView style={s.list} contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
        {requests.length === 0 && (
          <View style={s.emptyCard}>
            <Ionicons name="document-text-outline" size={24} color={theme.primary} />
            <Text style={s.emptyTitle}>{tr('Одоогоор хүсэлт алга')}</Text>
            <Text style={s.emptyText}>{tr('Шинэ хүсэлт илгээвэл энд таны нэр дээр харагдана.')}</Text>
          </View>
        )}
        {requests.map((req) => {
          const st = STATUS[req.status] || STATUS.sent;
          const catColor = CAT_COLOR[req.category] || '#888';
          return (
            <TouchableOpacity key={req._id} style={s.card} activeOpacity={0.9}>
              {/* Top row */}
              <View style={s.cardTop}>
                <View style={[s.catTag, { backgroundColor: catColor + '20' }]}>
                  <Text style={[s.catTxt, { color: catColor }]}>{req.category}</Text>
                </View>
                <View style={[s.statusTag, { backgroundColor: st.bg }]}>
                  <Text style={[s.statusTxt, { color: st.color }]}>{tr(st.label)}</Text>
                </View>
              </View>

              <Text style={s.cardTitle}>{req.title}</Text>
              <Text style={s.cardDate}>{new Date(req.createdAt).toLocaleDateString()}</Text>
              <Text style={s.cardDesc} numberOfLines={2}>{req.desc}</Text>
              {!!req.images?.length && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.imageRow}>
                  {req.images.map((image, index) => (
                    <Image key={`${req._id}-${index}`} source={{ uri: image }} style={s.requestImage} />
                  ))}
                </ScrollView>
              )}
              {!!req.workerReply && (
                <View style={s.replyBox}>
                  <Text style={s.replyLabel}>{tr('Ажилтны хариу')}</Text>
                  <Text style={s.replyText}>{req.workerReply}</Text>
                </View>
              )}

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
                        {tr(step)}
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

function createStyles(C, scale) {
  return StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.primary },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16,
  },
  headerTitle: { color: '#fff', fontSize: 20 * scale, fontWeight: '700' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13 * scale, marginTop: 2 },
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
  catTxt: { fontSize: 11 * scale, fontWeight: '600' },
  statusTag: { borderRadius: 7, paddingHorizontal: 9, paddingVertical: 3 },
  statusTxt: { fontSize: 11 * scale, fontWeight: '600' },
  cardTitle: { fontSize: 15 * scale, fontWeight: '700', color: C.text, marginBottom: 3 },
  cardDate: { fontSize: 11.5 * scale, color: C.sub, marginBottom: 6 },
  cardDesc: { fontSize: 13 * scale, color: C.sub, lineHeight: 18 * scale, marginBottom: 14 },
  imageRow: { gap: 8, marginBottom: 12 },
  requestImage: { width: 84, height: 84, borderRadius: 10, backgroundColor: C.soft },
  replyBox: { backgroundColor: C.soft, borderRadius: 10, padding: 10, marginBottom: 14 },
  replyLabel: { fontSize: 11 * scale, color: C.primary, fontWeight: '700', marginBottom: 3 },
  replyText: { fontSize: 12.5 * scale, color: C.text, lineHeight: 18 * scale },
  emptyCard: {
    backgroundColor: C.card, borderRadius: 16, padding: 18, alignItems: 'center',
    borderWidth: 1, borderColor: C.border, marginBottom: 12,
  },
  emptyTitle: { fontSize: 15 * scale, fontWeight: '700', color: C.text, marginTop: 8 },
  emptyText: { fontSize: 12.5 * scale, color: C.sub, textAlign: 'center', marginTop: 4 },

  stepsWrap: { flexDirection: 'row', alignItems: 'flex-start' },
  stepCol: { flex: 1, alignItems: 'center', position: 'relative' },
  stepDot: {
    width: 20, height: 20, borderRadius: 10, borderWidth: 2,
    borderColor: C.border, backgroundColor: C.card,
    justifyContent: 'center', alignItems: 'center', zIndex: 1,
  },
  stepDotDone: { borderColor: C.primary, backgroundColor: C.primary },
  stepDotActive: { borderColor: C.orange, backgroundColor: C.orange },
  stepLine: {
    position: 'absolute', top: 9, left: '50%', right: '-50%',
    height: 2, backgroundColor: C.border,
  },
  stepLineDone: { backgroundColor: C.primary },
  stepLabel: { fontSize: 10 * scale, color: C.sub, textAlign: 'center', marginTop: 5, lineHeight: 13 * scale },
  stepLabelDone: { color: C.primary },
  });
}
