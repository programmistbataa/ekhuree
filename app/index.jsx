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
  Alert,
  Image,
} from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiPost } from '../services/api';
import { useAppSettings } from '../context/AppSettingsContext';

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

export default function LoginScreen() {
  const router = useRouter();
  const { setCurrentUser } = useAppSettings();
  const [userType, setUserType] = useState('resident');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!username.trim() || !password) {
      Alert.alert('Алдаа', 'Нэвтрэх нэр болон нууц үгээ оруулна уу.');
      return;
    }

    setLoading(true);
    try {
      const result = await apiPost('/api/auth/login', {
        identifier: username,
        password,
        userType,
      });
      setCurrentUser(result.user);
      router.replace(userType === 'worker' ? '/(worker-tabs)/news' : '/(tabs)');
    } catch (error) {
      Alert.alert('Нэвтрэх боломжгүй', error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          {/* Logo */}
          <View style={s.logoWrap}>
            <View style={s.logoBox}>
              <Image source={require('../assets/logo-color.png')} style={s.logoImage} resizeMode="contain" />
            </View>
            <Text style={s.appName}>eKhuree</Text>
            <Text style={s.appSub}>Хорооны үйлчилгээний цахим платформ</Text>
          </View>

          {/* Card */}
          <View style={s.card}>
            <Text style={s.label}>Хэрэглэгчийн төрөл сонгох</Text>

            {/* Tabs */}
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

            {/* Username */}
            <Text style={s.label}>Утас, и-мэйл эсвэл нэвтрэх нэр</Text>
            <View style={s.inputRow}>
              <Ionicons name="call-outline" size={17} color={C.textSub} style={s.icoLeft} />
              <TextInput
                style={s.input}
                placeholder="99119911"
                placeholderTextColor={C.placeholder}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                keyboardType="default"
              />
            </View>

            {/* Password */}
            <Text style={s.label}>Нууц үг</Text>
            <View style={s.inputRow}>
              <Ionicons name="lock-closed-outline" size={17} color={C.textSub} style={s.icoLeft} />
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

            {/* Button */}
            <TouchableOpacity
              style={[s.btn, loading && s.btnDisabled]}
              activeOpacity={0.85}
              onPress={handleLogin}
              disabled={loading}
            >
              <Text style={s.btnTxt}>{loading ? 'Нэвтэрч байна...' : 'Нэвтрэх'}</Text>
            </TouchableOpacity>

            {/* Register link */}
            <View style={s.linkRow}>
              <Text style={s.linkTxt}>Шинэ хэрэглэгч үү? </Text>
              <TouchableOpacity onPress={() => router.push('/register')}>
                <Text style={s.link}>Бүртгүүлэх</Text>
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
  appName: { fontSize: 24, fontWeight: '700', color: C.textMain },
  appSub: { fontSize: 12.5, color: C.primary, marginTop: 3, textAlign: 'center' },

  card: {
    backgroundColor: C.card, borderRadius: 18, padding: 20,
    elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 10,
  },

  label: { fontSize: 13, fontWeight: '500', color: C.textMain, marginBottom: 8, marginTop: 4 },

  tabRow: {
    flexDirection: 'row', backgroundColor: '#F0F0F0',
    borderRadius: 12, padding: 4, marginBottom: 18, gap: 4,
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
    borderRadius: 12, paddingHorizontal: 12, height: 50, marginBottom: 14,
  },
  icoLeft: { marginRight: 8 },
  icoRight: { padding: 4 },
  input: { flex: 1, fontSize: 15, color: C.textMain },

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
