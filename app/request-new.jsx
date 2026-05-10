import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Switch, StatusBar, Modal, FlatList, Alert, Image,
} from 'react-native';
import { useEffect, useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { apiPost } from '../services/api';
import { useAppSettings } from '../context/AppSettingsContext';

const C = {
  orange: '#F07B3F', orangeLight: '#FEF0E8', orangeBorder: '#F5C4A8',
  primary: '#3DBB6A', bg: '#FDF8F5', card: '#fff',
  border: '#EEE', text: '#1A1A1A', sub: '#777',
  placeholder: '#C0C0C0',
};

const CATEGORIES = ['Дэд бүтэц', 'Цэвэрлэгээ', 'Үйлчилгээ', 'Аюулгүй байдал', 'Бусад'];
const DISTRICTS = ['Баянзүрх', 'Баянгол', 'Сүхбаатар', 'Чингэлтэй', 'Хан-Уул', 'Налайх'];
const KHOROOS = Array.from({ length: 30 }, (_, i) => `${i + 1}-р хороо`);
const MAX_IMAGE_BYTES = 2.5 * 1024 * 1024;

function estimatedBase64Bytes(base64) {
  return Math.ceil((base64.length * 3) / 4);
}

function Dropdown({ label, value, options, onSelect }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TouchableOpacity style={s.dropBtn} onPress={() => setOpen(true)} activeOpacity={0.8}>
        <Text style={s.dropVal} numberOfLines={1}>{value}</Text>
        <Ionicons name="chevron-down" size={15} color={C.sub} />
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity style={s.overlay} activeOpacity={1} onPress={() => setOpen(false)}>
          <View style={s.dropMenu}>
            <Text style={s.dropTitle}>{label}</Text>
            <FlatList
              data={options}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[s.dropItem, item === value && s.dropItemOn]}
                  onPress={() => { onSelect(item); setOpen(false); }}
                >
                  <Text style={[s.dropItemTxt, item === value && s.dropItemTxtOn]}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

function StepIndicator({ current }) {
  return (
    <View style={s.steps}>
      {[1, 2, 3].map((n, i) => (
        <View key={n} style={s.stepRow}>
          <View style={[s.stepCircle, current === n && s.stepCircleOn, current > n && s.stepCircleDone]}>
            {current > n
              ? <Ionicons name="checkmark" size={12} color="#fff" />
              : <Text style={[s.stepNum, current === n && s.stepNumOn]}>{n}</Text>}
          </View>
          {i < 2 && <View style={[s.stepConnector, current > n && s.stepConnectorDone]} />}
        </View>
      ))}
    </View>
  );
}

export default function RequestNewScreen() {
  const router = useRouter();
  const { currentUser, tr } = useAppSettings();
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState('Бусад');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [anonymous, setAnonymous] = useState(false);
  const [district, setDistrict] = useState('Баянзүрх');
  const [khoroo, setKhoroo] = useState('1-р хороо');
  const [address, setAddress] = useState('');
  const [images, setImages] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const canNext1 = title.trim().length > 0;

  useEffect(() => {
    if (currentUser?.district) {
      setDistrict(currentUser.district);
    }
    if (currentUser?.khoroo) {
      setKhoroo(currentUser.khoroo);
    }
  }, [currentUser?.district, currentUser?.khoroo]);

  async function pickImage() {
    if (images.length >= 3) {
      Alert.alert(tr('Хязгаар'), tr('3 хүртэл зураг нэмэх боломжтой.'));
      return;
    }

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(tr('Зөвшөөрөл хэрэгтэй'), tr('Зураг сонгохын тулд gallery зөвшөөрөл өгнө үү.'));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.25,
      base64: true,
    });

    const asset = result.assets?.[0];
    if (result.canceled || !asset?.base64) {
      return;
    }

    if (estimatedBase64Bytes(asset.base64) > MAX_IMAGE_BYTES) {
      Alert.alert(tr('Зураг хэт том байна'), tr('Жижиг хэмжээтэй зураг сонгоно уу.'));
      return;
    }

    const mimeType = asset.mimeType || 'image/jpeg';
    setImages((current) => [...current, { uri: asset.uri, dataUrl: `data:${mimeType};base64,${asset.base64}` }]);
  }

  function removeImage(index) {
    setImages((current) => current.filter((_image, imageIndex) => imageIndex !== index));
  }

  async function submitRequest() {
    if (!currentUser?._id) {
      Alert.alert(tr('Нэвтрэлт хэрэгтэй'), tr('Хүсэлт илгээхийн тулд эхлээд нэвтэрнэ үү.'));
      return;
    }

    setSubmitting(true);
    try {
      await apiPost('/api/requests', {
        title,
        desc,
        category,
        district,
        khoroo,
        address,
        urgent,
        anonymous,
        requesterName: currentUser?.fullName || '',
        createdBy: currentUser?._id || null,
        images: images.map((image) => image.dataUrl),
      });
      Alert.alert(tr('Амжилттай'), tr('Таны хүсэлт хадгалагдлаа.'));
      router.replace('/(tabs)/requests');
    } catch (error) {
      Alert.alert(tr('Хүсэлт илгээх боломжгүй'), error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={C.orange} />

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => (step === 1 ? router.back() : setStep(step - 1))} style={s.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={s.headerTitle}>{tr('Хүсэлт илгээх')}</Text>
          <Text style={s.headerSub}>{category}</Text>
        </View>
      </View>

      <StepIndicator current={step} />

      <ScrollView style={s.body} contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        {/* ── Step 1 ── */}
        {step === 1 && (
          <>
            <Text style={s.sectionLabel}>{tr('АНГИЛАЛ')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[s.catChip, category === cat && s.catChipOn]}
                    onPress={() => setCategory(cat)}
                  >
                    <Text style={[s.catTxt, category === cat && s.catTxtOn]}>{tr(cat)}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <Text style={s.sectionLabel}>{tr('АСУУДЛЫН ГАРЧИГ')} <Text style={{ color: C.orange }}>*</Text></Text>
            <TextInput
              style={s.input}
              placeholder="Жишээз: Гудамжны гэрэл асахгүй байна"
              placeholderTextColor={C.placeholder}
              value={title}
              onChangeText={setTitle}
            />

            <Text style={s.sectionLabel}>{tr('ДЭЛГЭРЭНГҮЙ ТАЙЛБАР')}</Text>
            <TextInput
              style={[s.input, s.textarea]}
              placeholder={tr('Тохиолдсон асуудлаа дэлгэрэнгүй тайлбарлана уу...')}
              placeholderTextColor={C.placeholder}
              value={desc}
              onChangeText={setDesc}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <View style={s.toggleCard}>
              <View style={s.toggleRow}>
                <Ionicons name="alert-circle-outline" size={18} color="#E53935" />
                <Text style={s.toggleLabel}>{tr('Яаралтай')}</Text>
                <Switch
                  value={urgent} onValueChange={setUrgent}
                  trackColor={{ false: '#ddd', true: '#FCCACA' }}
                  thumbColor={urgent ? '#E53935' : '#fff'}
                />
              </View>
            </View>

            <View style={s.toggleCard}>
              <TouchableOpacity style={s.toggleRow} onPress={() => setAnonymous(!anonymous)}>
                <Ionicons name="eye-off-outline" size={18} color={C.sub} />
                <View style={{ flex: 1 }}>
                  <Text style={s.toggleLabel}>{tr('Нууцлалтай илгээх')}</Text>
                  <Text style={s.toggleDesc}>{tr('Таны нэр харагдахгүй')}</Text>
                </View>
                <Switch
                  value={anonymous} onValueChange={setAnonymous}
                  trackColor={{ false: '#ddd', true: C.primary + '80' }}
                  thumbColor={anonymous ? C.primary : '#fff'}
                />
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* ── Step 2 ── */}
        {step === 2 && (
          <>
            <Text style={s.sectionLabel}>{tr('БАЙРШИЛ СОНГОХ')}</Text>
            <View style={s.dropRow}>
              <View style={s.dropCol}>
                <Text style={s.dropLabel}>{tr('Дүүрэг')}</Text>
                <View style={s.dropWithIcon}>
                  <Ionicons name="location-outline" size={14} color={C.sub} style={{ marginRight: 4 }} />
                  <Dropdown label={tr('Дүүрэг')} value={district} options={DISTRICTS} onSelect={setDistrict} />
                </View>
              </View>
              <View style={s.dropCol}>
                <Text style={s.dropLabel}>{tr('Хороо')}</Text>
                <Dropdown label={tr('Хороо')} value={khoroo} options={KHOROOS} onSelect={setKhoroo} />
              </View>
            </View>

            <TextInput
              style={[s.input, { marginBottom: 20 }]}
              placeholder={tr('Байршлын нэмэлт тайлбар (байр, гудам...)')}
              placeholderTextColor={C.placeholder}
              value={address}
              onChangeText={setAddress}
            />

            <Text style={s.sectionLabel}>{tr('ЗУРАГ НЭМЭХ (СОНГОЛТОЙ)')}</Text>
            <TouchableOpacity style={s.photoBox} onPress={pickImage}>
              <Ionicons name="camera-outline" size={28} color="#bbb" />
              <Text style={s.photoTxt}>{tr('Зураг оруулах')}</Text>
            </TouchableOpacity>
            {images.length > 0 && (
              <View style={s.previewRow}>
                {images.map((image, index) => (
                  <View key={image.uri} style={s.previewWrap}>
                    <Image source={{ uri: image.uri }} style={s.previewImage} />
                    <TouchableOpacity style={s.removeImageBtn} onPress={() => removeImage(index)}>
                      <Ionicons name="close" size={14} color="#fff" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
            <Text style={s.photoHint}>{tr('Зургийг оруулснаар асуудал илүү хурдан шийдэгдэх магадлал өндөр.')}</Text>
          </>
        )}

        {/* ── Step 3 ── */}
        {step === 3 && (
          <>
            <Text style={s.summaryTitle}>{tr('Хүсэлтийн хураангуй')}</Text>
            {[
              { label: tr('Ангилал'), value: tr(category) },
              { label: tr('Гарчиг'), value: title },
              { label: tr('Тайлбар'), value: desc || '—' },
              { label: tr('Дүүрэг / Хороо'), value: `${district} • ${khoroo}` },
              { label: tr('Нэмэлт'), value: address || '—' },
              { label: tr('Зураг'), value: images.length ? `${images.length} ${tr('зураг')}` : tr('Үгүй') },
              { label: tr('Яаралтай'), value: urgent ? tr('Тийм') : tr('Үгүй') },
              { label: tr('Нэр'), value: anonymous ? tr('Нууцлалтай') : (currentUser?.fullName || tr('Нэргүй')) },
            ].map((row, i, arr) => (
              <View key={row.label} style={[s.summaryRow, i === arr.length - 1 && { borderBottomWidth: 0 }]}>
                <Text style={s.summaryLabel}>{row.label}</Text>
                <Text style={s.summaryVal}>{row.value}</Text>
              </View>
            ))}
          </>
        )}
      </ScrollView>

      {/* Bottom buttons */}
      <View style={s.bottomBar}>
        {step > 1 && (
          <TouchableOpacity style={s.backBtnBottom} onPress={() => setStep(step - 1)}>
            <Ionicons name="arrow-back" size={16} color={C.sub} />
            <Text style={s.backBtnTxt}> {tr('Буцах')}</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[s.nextBtn, step === 1 && !canNext1 && s.nextBtnDisabled, { flex: 1 }]}
          onPress={() => step < 3 ? setStep(step + 1) : submitRequest()}
          disabled={(step === 1 && !canNext1) || submitting}
          activeOpacity={0.85}
        >
          {step === 3
            ? <><Ionicons name="send" size={15} color="#fff" /><Text style={s.nextBtnTxt}>{submitting ? ` ${tr('Илгээж байна...')}` : ` ${tr('Илгээх')}`}</Text></>
            : <Text style={s.nextBtnTxt}>{tr('Үргэлжлүүлэх →')}</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.orange, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16,
  },
  backBtn: { padding: 4 },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 1 },

  steps: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: C.orange, paddingBottom: 16, paddingHorizontal: 40,
  },
  stepRow: { flexDirection: 'row', alignItems: 'center', flex: 1, justifyContent: 'center' },
  stepCircle: {
    width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center', alignItems: 'center',
  },
  stepCircleOn: { backgroundColor: '#fff' },
  stepCircleDone: { backgroundColor: C.primary },
  stepNum: { fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.7)' },
  stepNumOn: { color: C.orange },
  stepConnector: { flex: 1, height: 2, backgroundColor: 'rgba(255,255,255,0.3)', marginHorizontal: 4 },
  stepConnectorDone: { backgroundColor: '#fff' },

  body: { flex: 1, backgroundColor: C.bg },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: C.sub, letterSpacing: 0.5, marginBottom: 10 },

  catChip: {
    paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20,
    borderWidth: 1.5, borderColor: '#ddd', backgroundColor: '#fff',
  },
  catChipOn: { borderColor: C.primary, backgroundColor: '#E8F8EE' },
  catTxt: { fontSize: 13, color: C.sub, fontWeight: '500' },
  catTxtOn: { color: C.primary, fontWeight: '600' },

  input: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#E8E8E8',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13,
    fontSize: 14, color: C.text, marginBottom: 16,
  },
  textarea: { minHeight: 100, paddingTop: 13 },

  toggleCard: {
    backgroundColor: '#fff', borderRadius: 12, borderWidth: 1,
    borderColor: '#E8E8E8', paddingHorizontal: 14, paddingVertical: 4, marginBottom: 10,
  },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  toggleLabel: { flex: 1, fontSize: 14, fontWeight: '500', color: C.text },
  toggleDesc: { fontSize: 11.5, color: C.sub, marginTop: 1 },

  dropRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  dropCol: { flex: 1 },
  dropLabel: { fontSize: 12, color: C.sub, fontWeight: '500', marginBottom: 6 },
  dropWithIcon: { flexDirection: 'row', alignItems: 'center' },
  dropBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#E8E8E8',
    borderRadius: 12, paddingHorizontal: 12, height: 46, flex: 1,
  },
  dropVal: { fontSize: 13.5, color: C.text, flex: 1 },

  photoBox: {
    height: 110, backgroundColor: '#FAF9F7', borderRadius: 12,
    borderWidth: 1.5, borderColor: '#E0E0E0', borderStyle: 'dashed',
    justifyContent: 'center', alignItems: 'center', gap: 8, marginBottom: 10,
  },
  photoTxt: { fontSize: 14, color: '#bbb' },
  photoHint: { fontSize: 12, color: '#aaa', lineHeight: 17 },
  previewRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  previewWrap: { position: 'relative' },
  previewImage: { width: 78, height: 78, borderRadius: 10, backgroundColor: '#eee' },
  removeImageBtn: {
    position: 'absolute', right: -6, top: -6, width: 22, height: 22, borderRadius: 11,
    backgroundColor: '#E53935', alignItems: 'center', justifyContent: 'center',
  },

  summaryTitle: { fontSize: 16, fontWeight: '700', color: C.text, marginBottom: 14 },
  summaryRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
  },
  summaryLabel: { fontSize: 13, color: C.sub, width: 110 },
  summaryVal: { fontSize: 13, color: C.text, fontWeight: '500', flex: 1, textAlign: 'right' },

  bottomBar: {
    flexDirection: 'row', gap: 10, paddingHorizontal: 20,
    paddingVertical: 14, backgroundColor: '#fff',
    borderTopWidth: 1, borderTopColor: '#F0F0F0',
  },
  backBtnBottom: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18,
    paddingVertical: 13, borderRadius: 12, borderWidth: 1, borderColor: '#E0E0E0',
  },
  backBtnTxt: { fontSize: 14, color: C.sub, fontWeight: '500' },
  nextBtn: {
    backgroundColor: C.orange, borderRadius: 12, paddingVertical: 14,
    alignItems: 'center', flexDirection: 'row', justifyContent: 'center',
  },
  nextBtnDisabled: { backgroundColor: '#F5C4A8' },
  nextBtnTxt: { color: '#fff', fontSize: 15, fontWeight: '700' },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', padding: 32 },
  dropMenu: { backgroundColor: '#fff', borderRadius: 16, padding: 4, maxHeight: 320, elevation: 10 },
  dropTitle: { fontSize: 14, fontWeight: '600', color: C.text, padding: 14, paddingBottom: 8 },
  dropItem: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10 },
  dropItemOn: { backgroundColor: '#E8F8EE' },
  dropItemTxt: { fontSize: 14, color: C.text },
  dropItemTxtOn: { color: C.primary, fontWeight: '600' },
});
