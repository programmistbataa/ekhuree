import {
  View, Text, TouchableOpacity, Switch, StyleSheet, StatusBar, ScrollView,
} from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

const C = {
  primary: '#3DBB6A', bg: '#F4FAF6', card: '#fff',
  border: '#DFF0E6', text: '#1A1A1A', sub: '#666',
};

export default function WorkerProfileScreen() {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);
  const [lang, setLang] = useState('mn');

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={C.primary} />

      <View style={s.header}>
        <Text style={s.headerTitle}>Профайл</Text>
        <Text style={s.headerSub}>Тохиргоогоо удирдах</Text>
      </View>

      <ScrollView
        style={s.body}
        contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile card */}
        <View style={s.profileCard}>
          <View style={s.avatarRow}>
            <View style={s.avatarWrap}>
              <Ionicons name="shield-outline" size={28} color={C.primary} />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={s.name}>Б. Тэмүүлэн</Text>
              <View style={s.roleBadge}>
                <Text style={s.roleTxt}>Хорооны ажилтан</Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => router.push('/profile-edit')} style={s.editBtn}>
              <Ionicons name="pencil-outline" size={16} color={C.primary} />
            </TouchableOpacity>
          </View>

          <View style={s.divider} />

          <View style={s.infoRow}>
            <Ionicons name="location-outline" size={15} color={C.sub} />
            <Text style={s.infoLabel}> Дүүрэг • Хороо</Text>
            <Text style={s.infoVal}>Баянзүрх • 12-р хороо</Text>
          </View>
          <View style={s.infoRow}>
            <Ionicons name="person-outline" size={15} color={C.sub} />
            <Text style={s.infoLabel}> Хүйс</Text>
            <Text style={s.infoVal}>Бусад</Text>
          </View>
          <View style={s.infoRow}>
            <Ionicons name="call-outline" size={15} color={C.sub} />
            <Text style={s.infoLabel}> Утас</Text>
            <Text style={s.infoVal}>+976 9999 9999</Text>
          </View>
        </View>

        {/* Dark mode */}
        <View style={s.settingsCard}>
          <View style={s.settingRow}>
            <Ionicons name="sunny-outline" size={17} color={C.sub} />
            <Text style={s.settingLabel}>Харанхуй горим</Text>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: '#ddd', true: C.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* Language */}
        <View style={s.settingsCard}>
          <View style={s.langRow}>
            <Ionicons name="globe-outline" size={17} color={C.sub} />
            <Text style={s.settingLabel}>Хэл солих</Text>
          </View>
          <View style={s.langBtns}>
            <TouchableOpacity
              style={[s.langBtn, lang === 'mn' && s.langBtnOn]}
              onPress={() => setLang('mn')}
            >
              <Text style={[s.langTxt, lang === 'mn' && s.langTxtOn]}>Монгол</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[s.langBtn, lang === 'en' && s.langBtnOn]}
              onPress={() => setLang('en')}
            >
              <Text style={[s.langTxt, lang === 'en' && s.langTxtOn]}>English</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Links */}
        <View style={s.settingsCard}>
          <TouchableOpacity style={s.linkRow}>
            <Ionicons name="help-circle-outline" size={17} color={C.sub} />
            <Text style={s.linkLabel}>Тусламж</Text>
            <Ionicons name="chevron-forward" size={15} color="#ccc" />
          </TouchableOpacity>
          <View style={s.lineDivider} />
          <TouchableOpacity style={s.linkRow} onPress={() => router.push('/profile-edit')}>
            <Ionicons name="pencil-outline" size={17} color={C.sub} />
            <Text style={s.linkLabel}>Профайл засах</Text>
            <Ionicons name="chevron-forward" size={15} color="#ccc" />
          </TouchableOpacity>
        </View>

        {/* Logout */}
        <TouchableOpacity style={s.logoutBtn} onPress={() => router.replace('/index')}>
          <Ionicons name="log-out-outline" size={18} color="#E53935" />
          <Text style={s.logoutTxt}> Гарах</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.primary },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 2 },
  body: { flex: 1, backgroundColor: C.bg },

  profileCard: {
    backgroundColor: C.card, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: C.border,
  },
  avatarRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  avatarWrap: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#E8F8EE', justifyContent: 'center', alignItems: 'center',
  },
  name: { fontSize: 17, fontWeight: '700', color: C.text, marginBottom: 4 },
  roleBadge: {
    backgroundColor: '#E8F8EE', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start',
  },
  roleTxt: { fontSize: 11, color: C.primary, fontWeight: '600' },
  editBtn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: '#E8F8EE', justifyContent: 'center', alignItems: 'center',
  },

  divider: { height: 1, backgroundColor: C.border, marginBottom: 12 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  infoLabel: { fontSize: 13, color: C.sub, flex: 1 },
  infoVal: { fontSize: 13, color: C.text, fontWeight: '500' },

  settingsCard: {
    backgroundColor: C.card, borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: C.border,
  },
  settingRow: { flexDirection: 'row', alignItems: 'center' },
  settingLabel: { flex: 1, fontSize: 14, color: C.text, marginLeft: 10 },
  langRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  langBtns: { flexDirection: 'row', gap: 8 },
  langBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 10,
    borderWidth: 1.5, borderColor: C.border, backgroundColor: '#F3FAF6', alignItems: 'center',
  },
  langBtnOn: { borderColor: C.primary, backgroundColor: '#E8F8EE' },
  langTxt: { fontSize: 13, color: C.sub, fontWeight: '500' },
  langTxtOn: { color: C.primary, fontWeight: '600' },

  linkRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  linkLabel: { flex: 1, fontSize: 14, color: C.text, marginLeft: 10 },
  lineDivider: { height: 1, backgroundColor: C.border, marginVertical: 8 },

  logoutBtn: {
    backgroundColor: '#FFF0F0', borderRadius: 14, paddingVertical: 14,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: '#FFCDD2',
  },
  logoutTxt: { fontSize: 15, color: '#E53935', fontWeight: '600' },
});
