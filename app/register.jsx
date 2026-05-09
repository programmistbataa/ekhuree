import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Modal,
  FlatList,
  Alert,
  Image,
} from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiPost } from '../services/api';

const C = {
  primary: '#3DBB6A',
  bg: '#EDF7F1',
  card: '#fff',
  border: '#DFF0E6',
  inputBg: '#F3FAF6',
  textMain: '#1A1A1A',
  textSub: '#888',
  placeholder: '#B0C8BB',
};

const DISTRICTS = ['Баянзүрх', 'Баянгол', 'Сүхбаатар', 'Чингэлтэй', 'Хан-Уул', 'Налайх', 'Багануур', 'Багахангай'];
const KHOROOS = Array.from({ length: 30 }, (_, i) => `${i + 1}-р хороо`);

function Dropdown({ label, value, options, onSelect }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TouchableOpacity style={s.dropBtn} onPress={() => setOpen(true)} activeOpacity={0.8}>
        <Text style={s.dropVal} numberOfLines={1}>{value}</Text>
        <Ionicons name="chevron-down" size={16} color={C.textSub} />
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

export default function RegisterScreen() {
  const router = useRouter();
  const [userType, setUserType] = useState('resident');
  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState('male');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [district, setDistrict] = useState('Баянзүрх');
  const [khoroo, setKhoroo] = useState('12-р хороо');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const GENDERS = [
    { key: 'male', label: 'Эрэгтэй' },
    { key: 'female', label: 'Эмэгтэй' },
    { key: 'other', label: 'Бусад' },
  ];

  async function handleRegister() {
    if (!fullName.trim() || !password || (!phone.trim() && !email.trim())) {
      Alert.alert('Алдаа', 'Нэр, нууц үг, утас эсвэл и-мэйлээ оруулна уу.');
      return;
    }

    if (password !== confirmPw) {
      Alert.alert('Алдаа', 'Нууц үг давталт таарахгүй байна.');
      return;
    }

    setLoading(true);
    try {
      await apiPost('/api/auth/register', {
        userType,
        fullName,
        gender,
        phone,
        email,
        district,
        khoroo,
        password,
      });
      Alert.alert('Амжилттай', 'Бүртгэл үүслээ. Одоо нэвтэрнэ үү.');
      router.back();
    } catch (error) {
      Alert.alert('Бүртгэх боломжгүй', error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          {/* Header */}
          <View style={s.logoWrap}>
            <View style={s.logoBox}>
              <Image source={require('../assets/logo-color.png')} style={s.logoImage} resizeMode="contain" />
            </View>
            <Text style={s.title}>Бүртгүүлэх</Text>
            <Text style={s.titleSub}>eKhuree-ийн нийгэмлэгт нэгдээрэй</Text>
          </View>

          {/* Card */}
          <View style={s.card}>

            {/* User type */}
            <Text style={s.label}>Хэрэглэгчийн төрөл сонгох</Text>
            <View style={s.tabRow}>
              <TouchableOpacity
                style={[s.tab, userType === 'resident' && s.tabOn]}
                onPress={() => setUserType('resident')}
                activeOpacity={0.8}
              >
                <Ionicons name="people-outline" size={16} color={userType === 'resident' ? C.primary : C.textSub} />
                <Text style={[s.tabTxt, userType === 'resident' && s.tabTxtOn]}>Оршин суугч</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.tab, userType === 'worker' && s.tabOn]}
                onPress={() => setUserType('worker')}
                activeOpacity={0.8}
              >
                <Ionicons name="shield-outline" size={16} color={userType === 'worker' ? C.primary : C.textSub} />
                <Text style={[s.tabTxt, userType === 'worker' && s.tabTxtOn]}>Хорооны ажилтан</Text>
              </TouchableOpacity>
            </View>

            {/* Full name */}
            <Text style={s.label}>Овог нэр</Text>
            <View style={s.inputRow}>
              <TextInput
                style={s.input}
                placeholder="Жишээз: Б. Дорж"
                placeholderTextColor={C.placeholder}
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
              />
            </View>

            {/* Gender */}
            <Text style={s.label}>Хүйс</Text>
            <View style={s.genderRow}>
              {GENDERS.map((g) => (
                <TouchableOpacity
                  key={g.key}
                  style={[s.genderBtn, gender === g.key && s.genderBtnOn]}
                  onPress={() => setGender(g.key)}
                  activeOpacity={0.8}
                >
                  <Text style={[s.genderTxt, gender === g.key && s.genderTxtOn]}>{g.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Phone */}
            <Text style={s.label}>Утасны дугаар</Text>
            <View style={s.inputRow}>
              <TextInput
                style={s.input}
                placeholder="+976 9999 9999"
                placeholderTextColor={C.placeholder}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>

            {/* Email */}
            <Text style={s.label}>И-мэйл эсвэл хэрэглэгчийн нэр</Text>
            <View style={s.inputRow}>
              <TextInput
                style={s.input}
                placeholder="name@example.mn"
                placeholderTextColor={C.placeholder}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            {/* District + Khoroo */}
            <View style={s.dropRow}>
              <View style={s.dropCol}>
                <Text style={s.label}>Дүүрэг</Text>
                <Dropdown label="Дүүрэг сонгох" value={district} options={DISTRICTS} onSelect={setDistrict} />
              </View>
              <View style={s.dropCol}>
                <Text style={s.label}>Хороо</Text>
                <Dropdown label="Хороо сонгох" value={khoroo} options={KHOROOS} onSelect={setKhoroo} />
              </View>
            </View>

            {/* Password */}
            <Text style={s.label}>Нууц үг</Text>
            <View style={s.inputRow}>
              <TextInput
                style={s.input}
                placeholder="••••••••"
                placeholderTextColor={C.placeholder}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPw}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowPw(!showPw)} style={s.icoRight}>
                <Ionicons name={showPw ? 'eye-outline' : 'eye-off-outline'} size={17} color={C.textSub} />
              </TouchableOpacity>
            </View>

            {/* Confirm password */}
            <Text style={s.label}>Нууц үг давтах</Text>
            <View style={s.inputRow}>
              <TextInput
                style={s.input}
                placeholder="••••••••"
                placeholderTextColor={C.placeholder}
                value={confirmPw}
                onChangeText={setConfirmPw}
                secureTextEntry={!showPw}
                autoCapitalize="none"
              />
            </View>

            {/* Button */}
            <TouchableOpacity style={[s.btn, loading && s.btnDisabled]} activeOpacity={0.85} onPress={handleRegister} disabled={loading}>
              <Text style={s.btnTxt}>{loading ? 'Бүртгэж байна...' : 'Бүртгүүлэх'}</Text>
            </TouchableOpacity>

            {/* Login link */}
            <View style={s.linkRow}>
              <Text style={s.linkTxt}>Бүртгэлтэй юу? </Text>
              <TouchableOpacity onPress={() => router.back()}>
                <Text style={s.link}>Нэвтрэх</Text>
              </TouchableOpacity>
            </View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },

  logoWrap: { alignItems: 'center', marginBottom: 24 },
  logoBox: {
    width: 68, height: 68, borderRadius: 18,
    backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center',
    marginBottom: 10, elevation: 4,
    shadowColor: C.primary, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 6,
    overflow: 'hidden',
  },
  logoImage: { width: 68, height: 68 },
  title: { fontSize: 24, fontWeight: '700', color: C.textMain },
  titleSub: { fontSize: 12.5, color: C.primary, marginTop: 3 },

  card: {
    backgroundColor: C.card, borderRadius: 18, padding: 20,
    elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 10,
  },

  label: { fontSize: 13, fontWeight: '500', color: C.textMain, marginBottom: 8, marginTop: 4 },

  tabRow: {
    flexDirection: 'row', backgroundColor: '#F0F0F0',
    borderRadius: 12, padding: 4, marginBottom: 16, gap: 4,
  },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 10, borderRadius: 9, gap: 5,
  },
  tabOn: {
    backgroundColor: C.card, borderWidth: 1.5, borderColor: C.primary,
    elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 3,
  },
  tabTxt: { fontSize: 13, color: C.textSub, fontWeight: '500' },
  tabTxtOn: { color: C.primary, fontWeight: '600' },

  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.inputBg, borderWidth: 1, borderColor: C.border,
    borderRadius: 12, paddingHorizontal: 14, height: 50, marginBottom: 14,
  },
  input: { flex: 1, fontSize: 15, color: C.textMain },
  icoRight: { padding: 4 },

  genderRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  genderBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 20,
    borderWidth: 1.5, borderColor: C.border,
    backgroundColor: C.inputBg, alignItems: 'center',
  },
  genderBtnOn: { borderColor: C.primary, backgroundColor: '#EAF8EF' },
  genderTxt: { fontSize: 13, color: C.textSub, fontWeight: '500' },
  genderTxtOn: { color: C.primary, fontWeight: '600' },

  dropRow: { flexDirection: 'row', gap: 10, marginBottom: 4 },
  dropCol: { flex: 1 },
  dropBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: C.inputBg, borderWidth: 1, borderColor: C.border,
    borderRadius: 12, paddingHorizontal: 12, height: 50, marginBottom: 14,
  },
  dropVal: { fontSize: 14, color: C.textMain, flex: 1 },

  // Modal dropdown
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', padding: 32 },
  dropMenu: {
    backgroundColor: C.card, borderRadius: 16, padding: 4,
    maxHeight: 320, elevation: 10,
  },
  dropTitle: { fontSize: 14, fontWeight: '600', color: C.textMain, padding: 14, paddingBottom: 8 },
  dropItem: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10 },
  dropItemOn: { backgroundColor: '#EAF8EF' },
  dropItemTxt: { fontSize: 14, color: C.textMain },
  dropItemTxtOn: { color: C.primary, fontWeight: '600' },

  btn: {
    backgroundColor: C.primary, borderRadius: 13, height: 50,
    justifyContent: 'center', alignItems: 'center', marginTop: 6, marginBottom: 16,
    elevation: 4, shadowColor: C.primary, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.35, shadowRadius: 6,
  },
  btnDisabled: { opacity: 0.7 },
  btnTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },

  linkRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  linkTxt: { fontSize: 13, color: C.textSub },
  link: { fontSize: 13, color: C.primary, fontWeight: '600' },
});
