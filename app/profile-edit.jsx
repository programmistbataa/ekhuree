import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, StatusBar, Modal, FlatList, Alert,
} from 'react-native';
import { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { apiPatch } from '../services/api';
import { useAppSettings } from '../context/AppSettingsContext';

const C = {
  primary: '#3DBB6A', bg: '#F4FAF6', card: '#fff',
  border: '#DFF0E6', text: '#1A1A1A', sub: '#666',
  placeholder: '#B0C8BB', inputBg: '#F3FAF6',
};

const GENDERS = ['Эрэгтэй', 'Эмэгтэй', 'Бусад'];
const DISTRICTS = ['Баянзүрх', 'Баянгол', 'Сүхбаатар', 'Чингэлтэй', 'Хан-Уул', 'Налайх'];
const KHOROOS = Array.from({ length: 30 }, (_, i) => `${i + 1}-р хороо`);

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

export default function ProfileEditScreen() {
  const router = useRouter();
  const { currentUser, setCurrentUser } = useAppSettings();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState('Бусад');
  const [district, setDistrict] = useState('Баянзүрх');
  const [khoroo, setKhoroo] = useState('1-р хороо');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      return;
    }

    setFullName(currentUser.fullName || '');
    setPhone(currentUser.phone || '');
    setEmail(currentUser.email || '');
    setGender(currentUser.gender || 'Бусад');
    setDistrict(currentUser.district || 'Баянзүрх');
    setKhoroo(currentUser.khoroo || '1-р хороо');
  }, [currentUser]);
  const avatarInitial = (fullName.trim()[0] || 'Х').toUpperCase();

  async function saveProfile() {
    if (!currentUser?._id) {
      Alert.alert('Алдаа', 'Эхлээд нэвтэрнэ үү.');
      return;
    }

    setSaving(true);
    try {
      const result = await apiPatch(`/api/users/${currentUser._id}`, {
        fullName,
        phone,
        email,
        gender,
        district,
        khoroo,
      });
      setCurrentUser(result.user);
      Alert.alert('Амжилттай', 'Профайл шинэчлэгдлээ.');
    } catch (error) {
      Alert.alert('Хадгалах боломжгүй', error.message);
    } finally {
      setSaving(false);
    }
  }

  async function savePassword() {
    if (!currentUser?._id) {
      Alert.alert('Алдаа', 'Эхлээд нэвтэрнэ үү.');
      return;
    }

    if (newPw !== confirmPw) {
      Alert.alert('Алдаа', 'Шинэ нууц үг давталт таарахгүй байна.');
      return;
    }

    setSavingPw(true);
    try {
      await apiPatch(`/api/users/${currentUser._id}/password`, {
        currentPassword: currentPw,
        newPassword: newPw,
      });
      setCurrentPw('');
      setNewPw('');
      setConfirmPw('');
      Alert.alert('Амжилттай', 'Нууц үг шинэчлэгдлээ.');
    } catch (error) {
      Alert.alert('Нууц үг солих боломжгүй', error.message);
    } finally {
      setSavingPw(false);
    }
  }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={C.primary} />

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={{ marginLeft: 12 }}>
          <Text style={s.headerTitle}>Профайл засах</Text>
          <Text style={s.headerSub}>Хувийн мэдээллээ шинэчлэх</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        {/* Avatar */}
        <View style={s.avatarSection}>
          <View style={s.avatar}>
            <Text style={s.avatarTxt}>{avatarInitial}</Text>
          </View>
          <TouchableOpacity style={s.changePhoto}>
            <Ionicons name="camera-outline" size={14} color={C.primary} />
            <Text style={s.changePhotoTxt}>Солих</Text>
          </TouchableOpacity>
          <Text style={s.avatarHint}>Профайл зургаа солих бол хайрцаг дээр дарна уу.</Text>
        </View>

        {/* User info */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Ionicons name="person-outline" size={15} color={C.sub} />
            <Text style={s.sectionTitle}> Хувийн мэдээлэл</Text>
          </View>

          <Field label="Овог нэр">
            <TextInput style={s.input} value={fullName} onChangeText={setFullName} autoCapitalize="words" />
          </Field>

          <Field label="Утасны дугаар">
            <TextInput style={s.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          </Field>

          <Field label="И-мэйл">
            <TextInput style={s.input} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
          </Field>

          <Field label="Хүйс">
            <View style={s.genderRow}>
              {GENDERS.map((g) => (
                <TouchableOpacity
                  key={g}
                  style={[s.genderBtn, gender === g && s.genderBtnOn]}
                  onPress={() => setGender(g)}
                >
                  <Text style={[s.genderTxt, gender === g && s.genderTxtOn]}>{g}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Field>

          <View style={s.dropRow}>
            <View style={s.dropCol}>
              <Text style={s.fieldLabel}>Дүүрэг</Text>
              <Dropdown label="Дүүрэг" value={district} options={DISTRICTS} onSelect={setDistrict} />
            </View>
            <View style={s.dropCol}>
              <Text style={s.fieldLabel}>Хороо</Text>
              <Dropdown label="Хороо" value={khoroo} options={KHOROOS} onSelect={setKhoroo} />
            </View>
          </View>

          <TouchableOpacity style={[s.saveBtn, saving && s.saveBtnDisabled]} activeOpacity={0.85} onPress={saveProfile} disabled={saving}>
            <Ionicons name="save-outline" size={16} color="#fff" />
            <Text style={s.saveBtnTxt}>{saving ? ' Хадгалж байна...' : ' Хадгалах'}</Text>
          </TouchableOpacity>
        </View>

        {/* Password change */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Ionicons name="lock-closed-outline" size={15} color={C.sub} />
            <Text style={s.sectionTitle}> Нууц үг солих</Text>
          </View>

          <Field label="Одоогийн нууц үг">
            <View style={s.pwRow}>
              <TextInput
                style={[s.input, { flex: 1, marginBottom: 0 }]}
                value={currentPw} onChangeText={setCurrentPw}
                secureTextEntry={!showPw} autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowPw(!showPw)} style={s.eyeBtn}>
                <Ionicons name={showPw ? 'eye-outline' : 'eye-off-outline'} size={17} color={C.sub} />
              </TouchableOpacity>
            </View>
          </Field>

          <Field label="Шинэ нууц үг">
            <TextInput style={s.input} value={newPw} onChangeText={setNewPw} secureTextEntry={!showPw} autoCapitalize="none" />
          </Field>

          <Field label="Шинэ нууц үг давтах">
            <TextInput style={s.input} value={confirmPw} onChangeText={setConfirmPw} secureTextEntry={!showPw} autoCapitalize="none" />
          </Field>

          <TouchableOpacity style={[s.saveBtn, savingPw && s.saveBtnDisabled]} activeOpacity={0.85} onPress={savePassword} disabled={savingPw}>
            <Text style={s.saveBtnTxt}>{savingPw ? 'Шинэчилж байна...' : 'Нууц үг шинэчлэх'}</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

function Field({ label, children }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.primary, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16,
  },
  backBtn: { padding: 4 },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 1 },

  scroll: { padding: 16, paddingBottom: 40 },

  avatarSection: { alignItems: 'center', marginBottom: 20 },
  avatar: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: C.primary,
    justifyContent: 'center', alignItems: 'center', marginBottom: 8,
  },
  avatarTxt: { color: '#fff', fontSize: 28, fontWeight: '700' },
  changePhoto: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#E8F8EE', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 5, marginBottom: 6,
  },
  changePhotoTxt: { fontSize: 13, color: C.primary, fontWeight: '600' },
  avatarHint: { fontSize: 12, color: C.sub, textAlign: 'center' },

  section: {
    backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 14,
    borderWidth: 1, borderColor: C.border,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: C.text },

  fieldLabel: { fontSize: 13, fontWeight: '500', color: C.sub, marginBottom: 7 },
  input: {
    backgroundColor: C.inputBg, borderWidth: 1, borderColor: C.border,
    borderRadius: 11, paddingHorizontal: 13, paddingVertical: 12,
    fontSize: 14, color: C.text, marginBottom: 0,
  },

  genderRow: { flexDirection: 'row', gap: 8 },
  genderBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 20,
    borderWidth: 1.5, borderColor: C.border, backgroundColor: C.inputBg, alignItems: 'center',
  },
  genderBtnOn: { borderColor: C.primary, backgroundColor: '#E8F8EE' },
  genderTxt: { fontSize: 13, color: C.sub, fontWeight: '500' },
  genderTxtOn: { color: C.primary, fontWeight: '600' },

  dropRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  dropCol: { flex: 1 },
  dropBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: C.inputBg, borderWidth: 1, borderColor: C.border,
    borderRadius: 11, paddingHorizontal: 12, height: 46,
  },
  dropVal: { fontSize: 14, color: C.text, flex: 1 },

  saveBtn: {
    backgroundColor: C.primary, borderRadius: 12, paddingVertical: 13,
    alignItems: 'center', flexDirection: 'row', justifyContent: 'center',
    marginTop: 4,
  },
  saveBtnDisabled: { opacity: 0.7 },
  saveBtnTxt: { color: '#fff', fontSize: 15, fontWeight: '700' },

  pwRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyeBtn: { padding: 6 },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', padding: 32 },
  dropMenu: { backgroundColor: '#fff', borderRadius: 16, padding: 4, maxHeight: 320, elevation: 10 },
  dropTitle: { fontSize: 14, fontWeight: '600', color: C.text, padding: 14, paddingBottom: 8 },
  dropItem: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10 },
  dropItemOn: { backgroundColor: '#E8F8EE' },
  dropItemTxt: { fontSize: 14, color: C.text },
  dropItemTxtOn: { color: C.primary, fontWeight: '600' },
});
