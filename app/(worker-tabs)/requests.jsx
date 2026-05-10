import {
  Alert,
  Image,
  Modal,
  TextInput,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { useEffect, useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppSettings } from '../../context/AppSettingsContext';
import { apiDelete, apiGet, apiPatch } from '../../services/api';

const C = {
  primary: '#3DBB6A', bg: '#F4FAF6', card: '#fff',
  border: '#DFF0E6', text: '#1A1A1A', sub: '#666',
};

const FILTERS = [
  { key: 'all', label: 'Бүгд' },
  { key: 'pending', label: 'Шийдээгүй' },
  { key: 'resolved', label: 'Шийдвэрлэгдсэн' },
];

export default function WorkerRequestsScreen() {
  const [filter, setFilter] = useState('all');
  const [requests, setRequests] = useState([]);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const { colors, fontScale, tr } = useAppSettings();
  const theme = useMemo(() => ({ ...C, ...colors }), [colors]);
  const s = useMemo(() => createStyles(theme, fontScale), [theme, fontScale]);

  async function loadRequests({ quiet = false } = {}) {
    try {
      const data = await apiGet('/api/requests');
      setRequests(data);
    } catch (error) {
      if (!quiet) {
        Alert.alert(tr('Хүсэлт ачаалж чадсангүй'), error.message);
      }
    }
  }

  async function updateStatus(id, status) {
    try {
      await apiPatch(`/api/requests/${id}`, { status });
      loadRequests({ quiet: true });
    } catch (error) {
      Alert.alert(tr('Төлөв шинэчлэх боломжгүй'), error.message);
    }
  }

  async function saveReply() {
    if (!replyingTo) return;

    try {
      await apiPatch(`/api/requests/${replyingTo._id}`, { workerReply: replyText });
      setReplyingTo(null);
      setReplyText('');
      loadRequests({ quiet: true });
    } catch (error) {
      Alert.alert(tr('Хариу хадгалах боломжгүй'), error.message);
    }
  }

  function openReply(req) {
    setReplyingTo(req);
    setReplyText(req.workerReply || '');
  }

  function deleteRequest(id) {
    Alert.alert(tr('Устгах уу?'), tr('Энэ хүсэлтийг бүр мөсөн устгана.'), [
      { text: tr('Болих'), style: 'cancel' },
      {
        text: tr('Устгах'),
        style: 'destructive',
        onPress: async () => {
          try {
            await apiDelete(`/api/requests/${id}`);
            loadRequests({ quiet: true });
          } catch (error) {
            Alert.alert(tr('Устгах боломжгүй'), error.message);
          }
        },
      },
    ]);
  }

  useEffect(() => {
    loadRequests();
    const timer = setInterval(() => loadRequests({ quiet: true }), 5000);
    return () => clearInterval(timer);
  }, []);

  const filtered = requests.filter((r) => {
    if (filter === 'all') return true;
    if (filter === 'pending') return r.status !== 'resolved';
    return r.status === 'resolved';
  });

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={theme.primary} />
      <View style={s.header}>
        <Text style={s.headerTitle}>{tr('Хүсэлт & гомдол')}</Text>
        <Text style={s.headerSub}>{tr('Иргэдийн ирүүлсэн хүсэлтийг хариуцах')}</Text>
      </View>

      <View style={s.filterWrap}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[s.filterBtn, filter === f.key && s.filterBtnOn]}
            onPress={() => setFilter(f.key)}
            activeOpacity={0.8}
          >
            <Text style={[s.filterTxt, filter === f.key && s.filterTxtOn]}>{tr(f.label)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={s.list} contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
        {filtered.map((req) => {
          const isPending = req.status !== 'resolved';
          const catColor = req.category === 'Цэвэрлэгээ' ? theme.primary : req.category === 'Үйлчилгээ' ? '#4BA3D3' : '#888';
          return (
            <TouchableOpacity key={req._id} style={s.card} activeOpacity={0.9}>
              <View style={s.cardTop}>
                <View style={s.avatarRow}>
                  <View style={s.avatar}>
                    <Text style={s.avatarTxt}>{req.anonymous ? '?' : 'Д'}</Text>
                  </View>
                  <Text style={s.nameText}>{req.anonymous ? tr('Нууцлалтай') : (req.requesterName || tr('Оршин суугч'))}</Text>
                </View>
                <View style={[s.statusBadge, { backgroundColor: isPending ? '#FEF0E8' : '#E8F8EE' }]}>
                  <Text style={[s.statusTxt, { color: isPending ? '#E8824F' : theme.primary }]}>
                    {isPending ? tr('Шийдээгүй') : tr('Шийдвэрлэгдсэн')}
                  </Text>
                </View>
              </View>
              <View style={s.catRow}>
                <View style={[s.catTag, { backgroundColor: catColor + '20' }]}>
                  <Text style={[s.catTxt, { color: catColor }]}>{req.category}</Text>
                </View>
              </View>
              <Text style={s.cardTitle}>{req.title}</Text>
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
              <Text style={s.cardDate}>{new Date(req.createdAt).toLocaleDateString()}</Text>
              <View style={s.actionRow}>
                <TouchableOpacity style={s.actionBtn} onPress={() => updateStatus(req._id, 'inprogress')}>
                  <Text style={s.actionTxt}>{tr('Явцад')}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[s.actionBtn, s.actionBtnDone]} onPress={() => updateStatus(req._id, 'resolved')}>
                  <Text style={s.actionTxtDone}>{tr('Шийдсэн')}</Text>
                </TouchableOpacity>
              </View>
              <View style={s.actionRow}>
                <TouchableOpacity style={s.actionBtn} onPress={() => openReply(req)}>
                  <Text style={s.actionTxt}>{tr('Хариу')}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[s.actionBtn, s.deleteBtn]} onPress={() => deleteRequest(req._id)}>
                  <Text style={s.deleteTxt}>{tr('Устгах')}</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <Modal visible={Boolean(replyingTo)} transparent animationType="fade" onRequestClose={() => setReplyingTo(null)}>
        <View style={s.modalOverlay}>
          <View style={s.replyModal}>
            <Text style={s.modalTitle}>{tr('Хүсэлтэд хариу бичих')}</Text>
            <Text style={s.modalSub}>{replyingTo?.title}</Text>
            <TextInput
              style={s.replyInput}
              value={replyText}
              onChangeText={setReplyText}
              placeholder={tr('Иргэнд харагдах хариу...')}
              placeholderTextColor={theme.sub}
              multiline
              textAlignVertical="top"
            />
            <View style={s.modalActions}>
              <TouchableOpacity style={s.cancelBtn} onPress={() => setReplyingTo(null)}>
                <Text style={s.cancelTxt}>{tr('Болих')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.saveReplyBtn} onPress={saveReply}>
                <Text style={s.saveReplyTxt}>{tr('Хадгалах')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function createStyles(C, scale) {
  return StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.primary },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  headerTitle: { color: '#fff', fontSize: 20 * scale, fontWeight: '700' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13 * scale, marginTop: 2 },

  filterWrap: {
    flexDirection: 'row', backgroundColor: C.card,
    paddingHorizontal: 16, paddingVertical: 10, gap: 8,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  filterBtn: {
    paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20,
    backgroundColor: C.soft,
  },
  filterBtnOn: { backgroundColor: C.primary },
  filterTxt: { fontSize: 13 * scale, color: C.sub, fontWeight: '500' },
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
    width: 32, height: 32, borderRadius: 16, backgroundColor: C.soft,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarTxt: { fontSize: 14 * scale, fontWeight: '700', color: C.primary },
  nameText: { fontSize: 13 * scale, fontWeight: '600', color: C.text },
  statusBadge: { borderRadius: 7, paddingHorizontal: 9, paddingVertical: 3 },
  statusTxt: { fontSize: 11 * scale, fontWeight: '600' },
  catRow: { marginBottom: 6 },
  catTag: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start' },
  catTxt: { fontSize: 11 * scale, fontWeight: '600' },
  cardTitle: { fontSize: 15 * scale, fontWeight: '700', color: C.text, marginBottom: 4 },
  cardDesc: { fontSize: 13 * scale, color: C.sub, lineHeight: 18 * scale, marginBottom: 8 },
  cardDate: { fontSize: 11.5 * scale, color: C.sub },
  imageRow: { gap: 8, marginBottom: 10 },
  requestImage: { width: 88, height: 88, borderRadius: 10, backgroundColor: C.soft },
  replyBox: { backgroundColor: C.soft, borderRadius: 10, padding: 10, marginBottom: 10 },
  replyLabel: { fontSize: 11 * scale, color: C.primary, fontWeight: '700', marginBottom: 3 },
  replyText: { fontSize: 12.5 * scale, color: C.text, lineHeight: 18 * scale },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  actionBtn: { flex: 1, alignItems: 'center', borderRadius: 10, paddingVertical: 9, backgroundColor: C.soft, borderWidth: 1, borderColor: C.border },
  actionBtnDone: { backgroundColor: C.primary, borderColor: C.primary },
  deleteBtn: { backgroundColor: '#FEF0F0', borderColor: '#FCCACA' },
  actionTxt: { fontSize: 12 * scale, color: C.text, fontWeight: '600' },
  actionTxtDone: { fontSize: 12 * scale, color: '#fff', fontWeight: '700' },
  deleteTxt: { fontSize: 12 * scale, color: '#E53935', fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', padding: 24 },
  replyModal: { backgroundColor: C.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: C.border },
  modalTitle: { fontSize: 16 * scale, fontWeight: '700', color: C.text },
  modalSub: { fontSize: 12.5 * scale, color: C.sub, marginTop: 3, marginBottom: 12 },
  replyInput: {
    minHeight: 110, borderRadius: 12, borderWidth: 1, borderColor: C.border,
    backgroundColor: C.soft, color: C.text, padding: 12, fontSize: 14 * scale,
  },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  cancelBtn: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 12, backgroundColor: C.soft },
  saveReplyBtn: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 12, backgroundColor: C.primary },
  cancelTxt: { color: C.text, fontWeight: '600', fontSize: 13 * scale },
  saveReplyTxt: { color: '#fff', fontWeight: '700', fontSize: 13 * scale },
  });
}
