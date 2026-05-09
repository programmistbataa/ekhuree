import {
  ActivityIndicator,
  Alert,
  View,
  Text,
  TouchableOpacity,
  Switch,
  StyleSheet,
  StatusBar,
  ScrollView,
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
  name: 'Ажилтан',
  role: 'Хорооны ажилтан',
  districtLabel: 'Дүүрэг • Хороо',
  districtValue: 'Байршил оруулаагүй',
  genderLabel: 'Хүйс',
  genderValue: 'Бусад',
  phoneLabel: 'Утас',
  phoneValue: '+976 9999 9999',
  darkMode: 'Харанхуй горим',
  fontSize: 'Үсгийн хэмжээ',
  language: 'Хэл солих',
  mongolian: 'Монгол',
  english: 'English',
  translate: 'Орчуулах',
  translating: 'Орчуулж байна...',
  help: 'Тусламж',
  editProfile: 'Профайл засах',
  logout: 'Гарах',
};

export default function WorkerProfileScreen() {
  const router = useRouter();
  const { darkMode, setDarkMode, fontSize, setFontSize, lang, setLang, fontScale, colors, currentUser, setCurrentUser } = useAppSettings();
  const [translatedLabels, setTranslatedLabels] = useState(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const s = useMemo(() => createStyles(colors, fontScale), [colors, fontScale]);
  const t = lang === 'en' && translatedLabels ? translatedLabels : LABELS;
  const displayName = currentUser?.fullName || t.name;
  const locationLabel = [currentUser?.district, currentUser?.khoroo].filter(Boolean).join(' • ') || t.districtValue;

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
    router.replace('/');
  }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

      <View style={s.header}>
        <Text style={s.headerTitle}>{t.title}</Text>
        <Text style={s.headerSub}>{t.subtitle}</Text>
      </View>

      <ScrollView
        style={s.body}
        contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.profileCard}>
          <View style={s.avatarRow}>
            <View style={s.avatarWrap}>
              <Ionicons name="shield-outline" size={28} color={colors.primary} />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={s.name}>{displayName}</Text>
              <View style={s.roleBadge}>
                <Text style={s.roleTxt}>{t.role}</Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => router.push('/profile-edit')} style={s.editBtn}>
              <Ionicons name="pencil-outline" size={16} color={colors.primary} />
            </TouchableOpacity>
          </View>

          <View style={s.divider} />

          <InfoRow icon="location-outline" label={t.districtLabel} value={locationLabel} styles={s} colors={colors} />
          <InfoRow icon="person-outline" label={t.genderLabel} value={currentUser?.gender || t.genderValue} styles={s} colors={colors} />
          <InfoRow icon="call-outline" label={t.phoneLabel} value={currentUser?.phone || t.phoneValue} styles={s} colors={colors} />
        </View>

        <View style={s.settingsCard}>
          <View style={s.settingRow}>
            <Ionicons name={darkMode ? 'moon-outline' : 'sunny-outline'} size={17} color={colors.sub} />
            <Text style={s.settingLabel}>{t.darkMode}</Text>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: '#ddd', true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        <View style={s.settingsCard}>
          <View style={s.langRow}>
            <Ionicons name="text-outline" size={17} color={colors.sub} />
            <Text style={s.settingLabel}>{t.fontSize}</Text>
          </View>
          <View style={s.langBtns}>
            {FONT_SIZES.map((size) => (
              <TouchableOpacity
                key={size}
                style={[s.langBtn, fontSize === size && s.langBtnOn]}
                onPress={() => setFontSize(size)}
              >
                <Text style={[s.langTxt, fontSize === size && s.langTxtOn]}>{size}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={s.settingsCard}>
          <View style={s.langRow}>
            <Ionicons name="globe-outline" size={17} color={colors.sub} />
            <Text style={s.settingLabel}>{t.language}</Text>
          </View>
          <View style={s.langBtns}>
            {[
              { value: 'mn', label: t.mongolian },
              { value: 'en', label: t.english },
            ].map((item) => (
              <TouchableOpacity
                key={item.value}
                style={[s.langBtn, lang === item.value && s.langBtnOn]}
                onPress={() => handleLanguage(item.value)}
                disabled={isTranslating}
              >
                <Text style={[s.langTxt, lang === item.value && s.langTxtOn]}>{item.label}</Text>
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

        <View style={s.settingsCard}>
          <TouchableOpacity style={s.linkRow} onPress={() => router.push('/faq-chatbot')}>
            <Ionicons name="help-circle-outline" size={17} color={colors.sub} />
            <Text style={s.linkLabel}>{t.help}</Text>
            <Ionicons name="chevron-forward" size={15} color={colors.sub} />
          </TouchableOpacity>
          <View style={s.lineDivider} />
          <TouchableOpacity style={s.linkRow} onPress={() => router.push('/profile-edit')}>
            <Ionicons name="pencil-outline" size={17} color={colors.sub} />
            <Text style={s.linkLabel}>{t.editProfile}</Text>
            <Ionicons name="chevron-forward" size={15} color={colors.sub} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={s.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={18} color="#E53935" />
          <Text style={s.logoutTxt}> {t.logout}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ icon, label, value, styles, colors }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={15} color={colors.sub} />
      <Text style={styles.infoLabel}> {label}</Text>
      <Text style={styles.infoVal}>{value}</Text>
    </View>
  );
}

function createStyles(C, scale) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: C.primary },
    header: { backgroundColor: C.primary, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
    headerTitle: { color: '#fff', fontSize: 20 * scale, fontWeight: '700' },
    headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13 * scale, marginTop: 2 },
    body: { flex: 1, backgroundColor: C.bg },

    profileCard: {
      backgroundColor: C.card, borderRadius: 16, padding: 16,
      borderWidth: 1, borderColor: C.border,
    },
    avatarRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
    avatarWrap: {
      width: 56, height: 56, borderRadius: 28,
      backgroundColor: C.soft, justifyContent: 'center', alignItems: 'center',
    },
    name: { fontSize: 17 * scale, fontWeight: '700', color: C.text, marginBottom: 4 },
    roleBadge: {
      backgroundColor: C.soft, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start',
    },
    roleTxt: { fontSize: 11 * scale, color: C.primary, fontWeight: '600' },
    editBtn: {
      width: 34, height: 34, borderRadius: 17,
      backgroundColor: C.soft, justifyContent: 'center', alignItems: 'center',
    },

    divider: { height: 1, backgroundColor: C.border, marginBottom: 12 },
    infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    infoLabel: { fontSize: 13 * scale, color: C.sub, flex: 1 },
    infoVal: { fontSize: 13 * scale, color: C.text, fontWeight: '500', flexShrink: 1, textAlign: 'right' },

    settingsCard: {
      backgroundColor: C.card, borderRadius: 14, padding: 14,
      borderWidth: 1, borderColor: C.border,
    },
    settingRow: { flexDirection: 'row', alignItems: 'center' },
    settingLabel: { flex: 1, fontSize: 14 * scale, color: C.text, marginLeft: 10 },
    langRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    langBtns: { flexDirection: 'row', gap: 8 },
    langBtn: {
      flex: 1, paddingVertical: 10, borderRadius: 10,
      borderWidth: 1.5, borderColor: C.border, backgroundColor: C.soft, alignItems: 'center',
    },
    langBtnOn: { borderColor: C.primary, backgroundColor: C.primary },
    langTxt: { fontSize: 13 * scale, color: C.sub, fontWeight: '500' },
    langTxtOn: { color: '#fff', fontWeight: '600' },
    translateBtn: {
      marginTop: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
      gap: 8, paddingVertical: 11, borderRadius: 12, backgroundColor: C.primary,
    },
    translateTxt: { fontSize: 14 * scale, color: '#fff', fontWeight: '700' },

    linkRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
    linkLabel: { flex: 1, fontSize: 14 * scale, color: C.text, marginLeft: 10 },
    lineDivider: { height: 1, backgroundColor: C.border, marginVertical: 8 },

    logoutBtn: {
      backgroundColor: C.dangerBg, borderRadius: 14, paddingVertical: 14,
      flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
      borderWidth: 1, borderColor: C.dangerBorder,
    },
    logoutTxt: { fontSize: 15 * scale, color: '#E53935', fontWeight: '600' },
  });
}
