import { View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { useMemo, useState } from 'react';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppSettings } from '../../context/AppSettingsContext';

const C = {
  primary: '#3DBB6A', primaryDark: '#2A9D5A', bg: '#F4FAF6',
  card: '#fff', border: '#DFF0E6', text: '#1A1A1A', sub: '#666',
};

const MATERIALS = [
  { key: 'plastic', label: 'Хуванцар', sub: 'PET, HDPE сав, шил' },
  { key: 'glass', label: 'Шил', sub: 'Лонх, шил сав' },
  { key: 'metal', label: 'Төмөр', sub: 'Лаазтай, дамар' },
  { key: 'paper', label: 'Цаас', sub: 'Картон, сонин' },
];

const SCHEDULE = [
  { day: 'Даваа', time: '08:00 - 12:00', types: ['Цаас', 'Картон'] },
  { day: 'Лхагва', time: '08:00 - 12:00', types: ['Хуванцар', 'Төмөр'] },
  { day: 'Баасан', time: '08:00 - 12:00', types: ['Шил', 'Цахилгаан хог'] },
];

const POINTS = [
  { name: 'Хорооны төв', hours: 'Нд-Ба: 09:00-18:00', loc: '2-р хороо, төв талбай', types: ['Хуванцар', 'Цаас', 'Картон', 'Шил'] },
  { name: 'Зах орчмын цэг', hours: 'Өдөр бүр: 07:00-19:00', loc: 'Зах, 22-р байр', types: ['Хуванцар', 'Картон', 'Шил'] },
  { name: 'Сургуулийн ойролцоо цэг', hours: 'Да-Ба: 08:00-17:00', loc: '8-р хороо, 5-р сургууль', types: ['Цаас', 'Картон', 'Цахилгаан хог'] },
];

const TYPE_COLOR = {
  Хуванцар: '#4BA3D3', Шил: '#3DBB6A', Төмөр: '#888',
  Цаас: '#F5A623', Картон: '#E8824F', 'Цахилгаан хог': '#9B59B6',
};

const WEIGHTS = [1, 2, 5, 10, 20];

export default function RecyclingScreen() {
  const [material, setMaterial] = useState('plastic');
  const [weightIdx, setWeightIdx] = useState(1);
  const { colors, fontScale, tr } = useAppSettings();
  const theme = useMemo(() => ({ ...C, ...colors, primaryDark: colors.primary }), [colors]);
  const s = useMemo(() => createStyles(theme, fontScale), [theme, fontScale]);

  const weight = WEIGHTS[weightIdx];
  const co2 = (weight * 2.5).toFixed(1);
  const curMat = MATERIALS.find((m) => m.key === material);

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={theme.primaryDark} />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={s.header}>
          <Text style={s.headerTitle}>{tr('Дахивар')}</Text>
          <Text style={s.headerSub}>{tr('Эко хүчин чармайлтаа хянах')}</Text>
        </View>

        <View style={s.body}>
          {/* My recycling card */}
          <View style={s.card}>
            <View style={s.cardHeader}>
              <View style={s.cardHeaderLeft}>
                <View style={s.recycleIcon}>
                  <MaterialCommunityIcons name="recycle" size={20} color={theme.primary} />
                </View>
                <Text style={s.cardTitle}>{tr('Миний дахивар')}</Text>
              </View>
              <TouchableOpacity style={s.co2Btn}>
                <Text style={s.co2BtnTxt}>{tr('CO₂ тооцолуур')}</Text>
              </TouchableOpacity>
            </View>

            <Text style={s.fieldLabel}>{tr('Материалын төрөл')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {MATERIALS.map((m) => (
                  <TouchableOpacity
                    key={m.key}
                    style={[s.matChip, material === m.key && s.matChipOn]}
                    onPress={() => setMaterial(m.key)}
                  >
                    <Text style={[s.matTxt, material === m.key && s.matTxtOn]}>{tr(m.label)}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View style={s.weightRow}>
              <Text style={s.fieldLabel}>{tr('Хэмжээ (кг)')}</Text>
              <Text style={s.weightVal}>{weight} кг</Text>
            </View>

            {/* Simple weight selector */}
            <View style={s.weightBtns}>
              {WEIGHTS.map((w, i) => (
                <TouchableOpacity
                  key={w}
                  style={[s.wBtn, weightIdx === i && s.wBtnOn]}
                  onPress={() => setWeightIdx(i)}
                >
                  <Text style={[s.wBtnTxt, weightIdx === i && s.wBtnTxtOn]}>{w}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={s.infoBox}>
              <MaterialCommunityIcons name="leaf" size={16} color={C.primary} />
              <Text style={s.infoTxt}>
                {' '}{tr('Та')} {weight} кг {tr(curMat?.label || '').toLowerCase()} {tr('дахивар тушаавал ойролцоогоор')}{' '}
                <Text style={{ fontWeight: '700', color: theme.primary }}>{co2} кг CO₂</Text>{tr('-ийн ялгарлыг хэмнэх боломжтой.')}
              </Text>
            </View>
            <Text style={s.matSub}>{tr(curMat?.sub)}</Text>
          </View>

          {/* Collection schedule */}
          <View style={s.section}>
            <View style={s.sectionHeader}>
              <MaterialCommunityIcons name="recycle" size={18} color={theme.primary} />
              <Text style={s.sectionTitle}> {tr('Хог авах хуваарь')}</Text>
            </View>
            {SCHEDULE.map((item, i) => (
              <View key={i} style={s.schedCard}>
                <View style={[s.dayBox, { backgroundColor: ['#EAF5FC', '#FEF8EA', '#FEECEB'][i] }]}>
                  <Text style={[s.dayTxt, { color: ['#4BA3D3', '#F5A623', '#E8824F'][i] }]}>{tr(item.day)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.schedTime}>{item.time}</Text>
                  <View style={{ flexDirection: 'row', gap: 5, flexWrap: 'wrap', marginTop: 3 }}>
                    {item.types.map((t) => (
                      <View key={t} style={[s.typeTag, { backgroundColor: (TYPE_COLOR[t] || '#888') + '20' }]}>
                        <Text style={[s.typeTxt, { color: TYPE_COLOR[t] || '#888' }]}>{tr(t)}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            ))}
          </View>

          {/* Collection points */}
          <View style={s.section}>
            <View style={s.sectionHeader}>
              <Ionicons name="location-outline" size={18} color={theme.primary} />
              <Text style={s.sectionTitle}> {tr('Дахивар авах цэгүүд')}</Text>
            </View>
            {POINTS.map((pt, i) => (
              <View key={i} style={s.pointCard}>
                <View style={s.pointTop}>
                  <Text style={s.pointName}>{tr(pt.name)}</Text>
                  <Text style={s.pointHours}>{tr(pt.hours)}</Text>
                </View>
                <Text style={s.pointLoc}>{tr(pt.loc)}</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
                  {pt.types.map((t) => (
                    <View key={t} style={[s.typeTag, { backgroundColor: (TYPE_COLOR[t] || '#888') + '20' }]}>
                      <Text style={[s.typeTxt, { color: TYPE_COLOR[t] || '#888' }]}>{tr(t)}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(C, scale) {
  return StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.primaryDark },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20 },
  headerTitle: { color: '#fff', fontSize: 22 * scale, fontWeight: '700' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13 * scale, marginTop: 3 },

  body: { backgroundColor: C.bg, borderTopLeftRadius: 0, flex: 1, padding: 16, gap: 16 },

  card: {
    backgroundColor: C.card, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: C.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  cardHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  recycleIcon: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.soft, justifyContent: 'center', alignItems: 'center' },
  cardTitle: { fontSize: 15 * scale, fontWeight: '700', color: C.text },
  co2Btn: { backgroundColor: C.soft, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  co2BtnTxt: { fontSize: 11 * scale, color: C.primary, fontWeight: '600' },

  fieldLabel: { fontSize: 12 * scale, fontWeight: '600', color: C.sub, marginBottom: 8 },

  matChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1.5, borderColor: C.border, backgroundColor: C.soft,
  },
  matChipOn: { borderColor: C.primary, backgroundColor: C.soft },
  matTxt: { fontSize: 13 * scale, color: C.sub, fontWeight: '500' },
  matTxtOn: { color: C.primary, fontWeight: '600' },

  weightRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  weightVal: { fontSize: 15 * scale, fontWeight: '700', color: C.primary },

  weightBtns: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  wBtn: {
    flex: 1, paddingVertical: 8, borderRadius: 10, borderWidth: 1.5,
    borderColor: C.border, backgroundColor: C.soft, alignItems: 'center',
  },
  wBtnOn: { borderColor: C.primary, backgroundColor: C.soft },
  wBtnTxt: { fontSize: 13 * scale, color: C.sub, fontWeight: '500' },
  wBtnTxtOn: { color: C.primary, fontWeight: '700' },

  infoBox: {
    flexDirection: 'row', backgroundColor: C.soft, borderRadius: 10,
    padding: 12, marginBottom: 8, borderLeftWidth: 3, borderLeftColor: C.primary,
  },
  infoTxt: { fontSize: 12.5 * scale, color: C.text, flex: 1, lineHeight: 18 * scale },
  matSub: { fontSize: 11 * scale, color: C.sub },

  section: { gap: 8 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  sectionTitle: { fontSize: 15 * scale, fontWeight: '700', color: C.text },

  schedCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.card,
    borderRadius: 12, padding: 12, gap: 12,
    borderWidth: 1, borderColor: C.border,
  },
  dayBox: { width: 56, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  dayTxt: { fontSize: 13 * scale, fontWeight: '700' },
  schedTime: { fontSize: 12.5 * scale, color: C.sub, fontWeight: '500' },

  typeTag: { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  typeTxt: { fontSize: 11 * scale, fontWeight: '600' },

  pointCard: {
    backgroundColor: C.card, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: C.border,
  },
  pointTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 3 },
  pointName: { fontSize: 13 * scale, fontWeight: '700', color: C.text, flex: 1 },
  pointHours: { fontSize: 11 * scale, color: C.primary, fontWeight: '500' },
  pointLoc: { fontSize: 12 * scale, color: C.sub },
  });
}
