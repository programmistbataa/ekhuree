import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Switch, StatusBar } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

const C = {
  primary: '#3DBB6A', bg: '#F4FAF6', card: '#fff',
  border: '#DFF0E6', text: '#1A1A1A', sub: '#666',
};

const FONT_SIZES = ['Жижиг', 'Дунд', 'Том'];
const LANGS = ['Монгол', 'English'];

export default function ProfileScreen() {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);
  const [fontSize, setFontSize] = useState('Дунд');
  const [lang, setLang] = useState('Монгол');

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>

        {/* Header */}
        <View style={s.header}>
          <Text style={s.headerTitle}>Профайл</Text>
          <Text style={s.headerSub}>Тохиргоогоо удирдах</Text>
        </View>

        {/* Avatar card */}
        <View style={[s.card, s.avatarCard]}>
          <View style={s.avatarRow}>
            <View style={s.avatar}>
              <Text style={s.avatarTxt}>Д</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.userName}>Д. Энжин</Text>
              <Text style={s.userRole}>Оршин суугч</Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/profile-edit')}>
              <Ionicons name="pencil-outline" size={20} color={C.primary} />
            </TouchableOpacity>
          </View>

          <View style={s.divider} />

          <InfoRow icon="location-outline" text="Баянзүрх • 12-р хороо" />
          <InfoRow icon="male-female-outline" text="Бусад" />
          <InfoRow icon="call-outline" text="+976 9999 9999" last />
        </View>

        {/* Settings */}
        <View style={s.card}>
          {/* Dark mode */}
          <View style={s.settingRow}>
            <View style={s.settingLeft}>
              <Ionicons name="sunny-outline" size={18} color={C.sub} />
              <Text style={s.settingLabel}>Харанхуй горим</Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: '#ddd', true: C.primary }}
              thumbColor="#fff"
            />
          </View>

          <View style={s.divider} />

          {/* Font size */}
          <View style={s.settingCol}>
            <View style={s.settingLeft}>
              <Ionicons name="text-outline" size={18} color={C.sub} />
              <Text style={s.settingLabel}>Үсгийн хэмжээ</Text>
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

          {/* Language */}
          <View style={s.settingCol}>
            <View style={s.settingLeft}>
              <Ionicons name="globe-outline" size={18} color={C.sub} />
              <Text style={s.settingLabel}>Хэл солих</Text>
            </View>
            <View style={s.segRow}>
              {LANGS.map((l) => (
                <TouchableOpacity
                  key={l}
                  style={[s.segBtn, lang === l && s.segBtnOn]}
                  onPress={() => setLang(l)}
                >
                  <Text style={[s.segTxt, lang === l && s.segTxtOn]}>{l}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Links */}
        <View style={s.card}>
          {[
            { icon: 'document-text-outline', label: 'Миний хүсэлтүүд', onPress: () => router.push('/(tabs)/requests') },
            { icon: 'help-circle-outline', label: 'Тусламж', onPress: () => {} },
            { icon: 'pencil-outline', label: 'Профайл засах', onPress: () => router.push('/profile-edit') },
          ].map((item, i, arr) => (
            <View key={item.label}>
              <TouchableOpacity style={s.linkRow} onPress={item.onPress} activeOpacity={0.7}>
                <Ionicons name={item.icon} size={18} color={C.sub} />
                <Text style={s.linkLabel}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={16} color="#bbb" />
              </TouchableOpacity>
              {i < arr.length - 1 && <View style={s.divider} />}
            </View>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity style={s.logoutBtn} activeOpacity={0.8} onPress={() => router.replace('/index')}>
          <Ionicons name="log-out-outline" size={18} color="#E53935" />
          <Text style={s.logoutTxt}>Гарах</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ icon, text, last }) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 }, !last && { borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }]}>
      <Ionicons name={icon} size={16} color={C.sub} />
      <Text style={{ fontSize: 14, color: '#333' }}>{text}</Text>
    </View>
  );
}

const C_sub = '#666';
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F4FAF6' },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  headerTitle: { fontSize: 22, fontWeight: '700', color: '#1A1A1A' },
  headerSub: { fontSize: 13, color: C_sub, marginTop: 2 },

  card: {
    backgroundColor: '#fff', borderRadius: 16, marginHorizontal: 16, marginBottom: 12,
    padding: 16, borderWidth: 1, borderColor: '#DFF0E6',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2,
  },
  avatarCard: {},
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 12 },
  avatar: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: '#3DBB6A', justifyContent: 'center', alignItems: 'center',
  },
  avatarTxt: { color: '#fff', fontSize: 22, fontWeight: '700' },
  userName: { fontSize: 17, fontWeight: '700', color: '#1A1A1A' },
  userRole: { fontSize: 13, color: '#3DBB6A', marginTop: 2 },
  divider: { height: 1, backgroundColor: '#F0F0F0', marginVertical: 8 },

  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
  settingCol: { paddingVertical: 4 },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  settingLabel: { fontSize: 14, color: '#1A1A1A', fontWeight: '500' },

  segRow: { flexDirection: 'row', gap: 8 },
  segBtn: {
    flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center',
    borderWidth: 1.5, borderColor: '#DFF0E6', backgroundColor: '#F3FAF6',
  },
  segBtnOn: { backgroundColor: '#3DBB6A', borderColor: '#3DBB6A' },
  segTxt: { fontSize: 13, color: C_sub, fontWeight: '500' },
  segTxtOn: { color: '#fff', fontWeight: '700' },

  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  linkLabel: { flex: 1, fontSize: 14, color: '#1A1A1A', fontWeight: '500' },

  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, marginHorizontal: 16, marginTop: 4, paddingVertical: 14,
    backgroundColor: '#FEF0F0', borderRadius: 14, borderWidth: 1, borderColor: '#FCCACA',
  },
  logoutTxt: { fontSize: 15, color: '#E53935', fontWeight: '600' },
});
