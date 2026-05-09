import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, StatusBar, Modal, FlatList,
} from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

const C = {
  primary: '#3DBB6A', bg: '#F4FAF6', card: '#fff',
  border: '#DFF0E6', text: '#1A1A1A', sub: '#666',
  placeholder: '#B0C8BB', inputBg: '#F3FAF6',
};

const DISTRICTS = ['Баянзүрх', 'Баянгол', 'Сүхбаатар', 'Чингэлтэй', 'Хан-Уул', 'Налайх'];
const KHOROOS = Array.from({ length: 30 }, (_, i) => `${i + 1}-р хороо`);

const MAIN_CATS = [
  { key: 'water', label: 'Ус тасрах', icon: 'water-outline', color: '#4BA3D3', bg: '#EAF5FC' },
  { key: 'power', label: 'Тог тасрах', icon: 'flash-outline', color: '#F5A623', bg: '#FEF8EA' },
  { key: 'recycle', label: 'Дахивар цуглуулга', icon: 'leaf-outline', color: '#3DBB6A', bg: '#E8F8EE' },
  { key: 'other', label: 'Бусад', icon: 'ellipsis-horizontal-outline', color: '#888', bg: '#F0F0F0' },
];

const NEWS_TYPES = ['Яаралтай', 'Анхааруулга', 'Мэдэгдэл', 'Дахивар'];

function Dropdown({ label, value, options, onSelect }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TouchableOpacity style={s.dropBtn} onPress={() => setOpen(true)} activeOpacity={0.8}>
        <Text style={s.dropVal} numberOfLines={1}>{value}</Text>
        <Ionicons name="chevron-down" size={14} color={C.sub} />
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

export default function PostScreen() {
  const [district, setDistrict] = useState('Баянзүрх');
  const [khoroo, setKhoroo] = useState('12-р хороо');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mainCat, setMainCat] = useState('water');
  const [newsType, setNewsType] = useState('Мэдэгдэл');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={C.primary} />
      <View style={s.header}>
        <Text style={s.headerTitle}>Мэдээ оруулах</Text>
        <Text style={s.headerSub}>Иргэдэд зориулсан мэдэгдэл нийтлэх</Text>
      </View>

      <ScrollView
        style={s.body}
        contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Location */}
        <View style={s.locCard}>
          <View style={s.locHeader}>
            <Ionicons name="location-outline" size={15} color={C.primary} />
            <Text style={s.locTitle}> Хаана нийтлэх</Text>
          </View>
          <View style={s.dropRow}>
            <View style={{ flex: 1 }}>
              <Dropdown label="Дүүрэг" value={district} options={DISTRICTS} onSelect={setDistrict} />
            </View>
            <View style={{ flex: 1 }}>
              <Dropdown label="Хороо" value={khoroo} options={KHOROOS} onSelect={setKhoroo} />
            </View>
          </View>
          <Text style={s.locHint}>Энэ мэдэгдэл зөвхөн дээр сонгосон хороонд харагдана.</Text>
        </View>

        {/* Title */}
        <View>
          <Text style={s.fieldLabel}>Гарчиг</Text>
          <TextInput
            style={s.input}
            placeholder="Жишээ: Ус тасрах хуваарь"
            placeholderTextColor={C.placeholder}
            value={title}
            onChangeText={setTitle}
          />
        </View>

        {/* Content */}
        <View>
          <Text style={s.fieldLabel}>Мэдэгдлийн агуулга</Text>
          <TextInput
            style={[s.input, s.textarea]}
            placeholder="Дэлгэрэнгүй мэдээлэл бичнэ үү..."
            placeholderTextColor={C.placeholder}
            value={content}
            onChangeText={setContent}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Main category */}
        <View>
          <Text style={s.fieldLabel}>Үндсэн төрөл</Text>
          <View style={s.chipGrid}>
            {MAIN_CATS.map((cat) => {
              const active = mainCat === cat.key;
              return (
                <TouchableOpacity
                  key={cat.key}
                  style={[s.catChip, active && { borderColor: cat.color, backgroundColor: cat.bg }]}
                  onPress={() => setMainCat(cat.key)}
                  activeOpacity={0.8}
                >
                  <Ionicons name={cat.icon} size={16} color={active ? cat.color : C.sub} />
                  <Text style={[s.catChipTxt, active && { color: cat.color }]}>{cat.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* News type */}
        <View>
          <Text style={s.fieldLabel}>Мэдэгдлийн төрөл</Text>
          <View style={s.chipGrid}>
            {NEWS_TYPES.map((t) => (
              <TouchableOpacity
                key={t}
                style={[s.typeChip, newsType === t && s.typeChipOn]}
                onPress={() => setNewsType(t)}
                activeOpacity={0.8}
              >
                <Text style={[s.typeChipTxt, newsType === t && s.typeChipTxtOn]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Date + Time */}
        <View style={s.dateTimeRow}>
          <View style={{ flex: 1 }}>
            <Text style={s.fieldLabel}>Огноо</Text>
            <View style={s.dateInput}>
              <Ionicons name="calendar-outline" size={15} color={C.sub} />
              <TextInput
                style={s.dateText}
                placeholder="mm/dd/yyy"
                placeholderTextColor={C.placeholder}
                value={date}
                onChangeText={setDate}
              />
            </View>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.fieldLabel}>Цаг</Text>
            <View style={s.dateInput}>
              <Ionicons name="time-outline" size={15} color={C.sub} />
              <TextInput
                style={s.dateText}
                placeholder="--:-- --"
                placeholderTextColor={C.placeholder}
                value={time}
                onChangeText={setTime}
              />
            </View>
          </View>
        </View>

        {/* Submit */}
        <TouchableOpacity style={s.submitBtn} activeOpacity={0.85}>
          <Ionicons name="send-outline" size={16} color="#fff" />
          <Text style={s.submitTxt}> Нийтлэх</Text>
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

  locCard: {
    backgroundColor: C.card, borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: C.border,
  },
  locHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  locTitle: { fontSize: 13, fontWeight: '600', color: C.text },
  dropRow: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  locHint: { fontSize: 11.5, color: C.sub, lineHeight: 16 },

  dropBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: C.inputBg, borderWidth: 1, borderColor: C.border,
    borderRadius: 10, paddingHorizontal: 10, height: 42,
  },
  dropVal: { fontSize: 13, color: C.text, flex: 1 },

  fieldLabel: { fontSize: 13, fontWeight: '500', color: C.sub, marginBottom: 8 },
  input: {
    backgroundColor: C.card, borderWidth: 1, borderColor: C.border,
    borderRadius: 12, paddingHorizontal: 13, paddingVertical: 12,
    fontSize: 14, color: C.text,
  },
  textarea: { minHeight: 100, paddingTop: 12 },

  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12,
    borderWidth: 1.5, borderColor: C.border, backgroundColor: C.inputBg,
    width: '47%',
  },
  catChipTxt: { fontSize: 13, color: C.sub, fontWeight: '500', flexShrink: 1 },
  typeChip: {
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12,
    borderWidth: 1.5, borderColor: C.border, backgroundColor: C.inputBg,
    width: '47%', alignItems: 'center',
  },
  typeChipOn: { borderColor: C.primary, backgroundColor: '#E8F8EE' },
  typeChipTxt: { fontSize: 13, color: C.sub, fontWeight: '500' },
  typeChipTxtOn: { color: C.primary, fontWeight: '600' },

  dateTimeRow: { flexDirection: 'row', gap: 10 },
  dateInput: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: C.card, borderWidth: 1, borderColor: C.border,
    borderRadius: 12, paddingHorizontal: 12, height: 46,
  },
  dateText: { flex: 1, fontSize: 14, color: C.text },

  submitBtn: {
    backgroundColor: C.primary, borderRadius: 14, height: 52,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    elevation: 4, shadowColor: C.primary, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.35, shadowRadius: 6,
  },
  submitTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', padding: 32 },
  dropMenu: { backgroundColor: '#fff', borderRadius: 16, padding: 4, maxHeight: 320, elevation: 10 },
  dropTitle: { fontSize: 14, fontWeight: '600', color: C.text, padding: 14, paddingBottom: 8 },
  dropItem: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10 },
  dropItemOn: { backgroundColor: '#E8F8EE' },
  dropItemTxt: { fontSize: 14, color: C.text },
  dropItemTxtOn: { color: C.primary, fontWeight: '600' },
});
