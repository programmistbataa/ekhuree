import {
  ActivityIndicator,
  Alert,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  StatusBar,
} from 'react-native';
import { useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAppSettings } from '../../context/AppSettingsContext';
import { translateTexts } from '../../services/translator';

const FONT_SIZES = ['Жижиг', 'Дунд', 'Том'];

const LABELS = {
  title: 'Профайл',
  subtitle: 'Тохиргоогоо удирдах',
  name: 'Хэрэглэгч',
  role: 'Оршин суугч',
  location: 'Байршил оруулаагүй',
  gender: 'Бусад',
  phone: '+976 9999 9999',
  darkMode: 'Харанхуй горим',
  fontSize: 'Үсгийн хэмжээ',
  language: 'Хэл солих',
  mongolian: 'Монгол',
  english: 'English',
  translate: 'Орчуулах',
  translating: 'Орчуулж байна...',
  requests: 'Миний хүсэлтүүд',
  help: 'Тусламж',
  editProfile: 'Профайл засах',
  logout: 'Гарах',
};

export default function ProfileScreen() {
  const router = useRouter();
  const { darkMode, setDarkMode, fontSize, setFontSize, lang, setLang, fontScale, colors, currentUser, setCurrentUser, setFaqOpen } = useAppSettings();
  const [translatedLabels, setTranslatedLabels] = useState(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const s = useMemo(() => createStyles(colors, fontScale), [colors, fontScale]);
  const t = lang === 'en' && translatedLabels ? translatedLabels : LABELS;
  const displayName = currentUser?.fullName || t.name;
  const locationLabel = [currentUser?.district, currentUser?.khoroo].filter(Boolean).join(' • ') || t.location;
  const avatarInitial = (displayName.trim()[0] || 'Х').toUpperCase();

  async function handleTranslate() {
    setIsTranslating(true);
    try {
      const keys = Object.keys(LABELS);
      const values = keys.map((key) => LABELS[key]);
      const translated = await translateTexts(values, 'en');
      setTranslatedLabels(Object.fromEntries(keys.map((key, index) => [key, translated[index]])));
      setLang('en');
    } catch (error) {
      Alert.alert('Translation failed', error.message || 'Could not translate profile text.');
    } finally {
      setIsTranslating(false);
    }
  }

  function handleLanguage(nextLang) {
    if (nextLang === 'mn') {
      setLang('mn');
      return;
    }
    handleTranslate();
  }

  function handleLogout() {
    setCurrentUser(null);
    setFaqOpen(false);
    router.replace('/');
  }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <StatusBar barStyle={darkMode ? 'light-content' : 'dark-content'} backgroundColor={colors.bg} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        <View style={s.header}>
          <Text style={s.headerTitle}>{t.title}</Text>
          <Text style={s.headerSub}>{t.subtitle}</Text>
        </View>

        <View style={[s.card, s.avatarCard]}>
          <View style={s.avatarRow}>
            <View style={s.avatar}>
              <Text style={s.avatarTxt}>{avatarInitial}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.userName}>{displayName}</Text>
              <Text style={s.userRole}>{currentUser?.userType === 'worker' ? 'Хорооны ажилтан' : t.role}</Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/profile-edit')}>
              <Ionicons name="pencil-outline" size={20} color={colors.primary} />
            </TouchableOpacity>
          </View>

          <View style={s.divider} />

          <InfoRow icon="location-outline" text={locationLabel} colors={colors} scale={fontScale} />
          <InfoRow icon="male-female-outline" text={currentUser?.gender || t.gender} colors={colors} scale={fontScale} />
          <InfoRow icon="call-outline" text={currentUser?.phone || t.phone} colors={colors} scale={fontScale} last />
        </View>

        <View style={s.card}>
          <View style={s.settingRow}>
            <View style={s.settingLeftInline}>
              <Ionicons name={darkMode ? 'moon-outline' : 'sunny-outline'} size={18} color={colors.sub} />
              <Text style={s.settingLabel}>{t.darkMode}</Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: '#ddd', true: colors.primary }}
              thumbColor="#fff"
            />
          </View>

          <View style={s.divider} />

          <View style={s.settingCol}>
            <View style={s.settingLeft}>
              <Ionicons name="text-outline" size={18} color={colors.sub} />
              <Text style={s.settingLabel}>{t.fontSize}</Text>
            </View>
            <View style={s.segRow}>
              {FONT_SIZES.map((f) => (
                <TouchableOpacity
                  key={f}
                  style={[s.segBtn, fontSize === f && s.segBtnOn]}
                  onPress={() => setFontSize(f)}
                >
                  <Text style={[s.segTxt, fontSize === f && s.segTxtOn]}>{f}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={s.divider} />

          <View style={s.settingCol}>
            <View style={s.settingLeft}>
              <Ionicons name="globe-outline" size={18} color={colors.sub} />
              <Text style={s.settingLabel}>{t.language}</Text>
            </View>
            <View style={s.segRow}>
              {[
                { value: 'mn', label: t.mongolian },
                { value: 'en', label: t.english },
              ].map((item) => (
                <TouchableOpacity
                  key={item.value}
                  style={[s.segBtn, lang === item.value && s.segBtnOn]}
                  onPress={() => handleLanguage(item.value)}
                  disabled={isTranslating}
                >
                  <Text style={[s.segTxt, lang === item.value && s.segTxtOn]}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={s.translateBtn} onPress={handleTranslate} disabled={isTranslating}>
              {isTranslating ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Ionicons name="language-outline" size={18} color="#fff" />
              )}
              <Text style={s.translateTxt}>{isTranslating ? t.translating : t.translate}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={s.card}>
          {[
            { icon: 'document-text-outline', label: t.requests, onPress: () => router.push('/(tabs)/requests') },
            { icon: 'help-circle-outline', label: t.help, onPress: () => setFaqOpen(true) },
            { icon: 'pencil-outline', label: t.editProfile, onPress: () => router.push('/profile-edit') },
          ].map((item, i, arr) => (
            <View key={item.label}>
              <TouchableOpacity style={s.linkRow} onPress={item.onPress} activeOpacity={0.7}>
                <Ionicons name={item.icon} size={18} color={colors.sub} />
                <Text style={s.linkLabel}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={16} color={colors.sub} />
              </TouchableOpacity>
              {i < arr.length - 1 && <View style={s.divider} />}
            </View>
          ))}
        </View>

        <TouchableOpacity style={s.logoutBtn} activeOpacity={0.8} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={18} color="#E53935" />
          <Text style={s.logoutTxt}>{t.logout}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ icon, text, last, colors, scale }) {
  return (
    <View style={[infoStyles.row, !last && { borderBottomWidth: 1, borderBottomColor: colors.divider }]}>
      <Ionicons name={icon} size={16} color={colors.sub} />
      <Text style={{ fontSize: 14 * scale, color: colors.text }}>{text}</Text>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
});

function createStyles(C, scale) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: C.bg },
    header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
    headerTitle: { fontSize: 22 * scale, fontWeight: '700', color: C.text },
    headerSub: { fontSize: 13 * scale, color: C.sub, marginTop: 2 },

    card: {
      backgroundColor: C.card, borderRadius: 16, marginHorizontal: 16, marginBottom: 12,
      padding: 16, borderWidth: 1, borderColor: C.border,
      shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2,
    },
    avatarCard: {},
    avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 12 },
    avatar: {
      width: 52, height: 52, borderRadius: 26,
      backgroundColor: C.primary, justifyContent: 'center', alignItems: 'center',
    },
    avatarTxt: { color: '#fff', fontSize: 22 * scale, fontWeight: '700' },
    userName: { fontSize: 17 * scale, fontWeight: '700', color: C.text },
    userRole: { fontSize: 13 * scale, color: C.primary, marginTop: 2 },
    divider: { height: 1, backgroundColor: C.divider, marginVertical: 8 },

    settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
    settingCol: { paddingVertical: 4 },
    settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
    settingLeftInline: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    settingLabel: { fontSize: 14 * scale, color: C.text, fontWeight: '500' },

    segRow: { flexDirection: 'row', gap: 8 },
    segBtn: {
      flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center',
      borderWidth: 1.5, borderColor: C.border, backgroundColor: C.soft,
    },
    segBtnOn: { backgroundColor: C.primary, borderColor: C.primary },
    segTxt: { fontSize: 13 * scale, color: C.sub, fontWeight: '500' },
    segTxtOn: { color: '#fff', fontWeight: '700' },
    translateBtn: {
      marginTop: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
      gap: 8, paddingVertical: 11, borderRadius: 12, backgroundColor: C.primary,
    },
    translateTxt: { fontSize: 14 * scale, color: '#fff', fontWeight: '700' },

    linkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
    linkLabel: { flex: 1, fontSize: 14 * scale, color: C.text, fontWeight: '500' },

    logoutBtn: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
      gap: 8, marginHorizontal: 16, marginTop: 4, paddingVertical: 14,
      backgroundColor: C.dangerBg, borderRadius: 14, borderWidth: 1, borderColor: C.dangerBorder,
    },
    logoutTxt: { fontSize: 15 * scale, color: '#E53935', fontWeight: '600' },
  });
}
