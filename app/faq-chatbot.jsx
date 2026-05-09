import { useMemo, useState } from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAppSettings } from '../context/AppSettingsContext';

const FAQS = [
  {
    question: 'Хүсэлт хэрхэн илгээх вэ?',
    answer: 'Нүүр хуудаснаас "Хүсэлт гаргах" товчийг дарж ангилал, гарчиг, байршлаа бөглөөд илгээнэ.',
  },
  {
    question: 'Миний хүсэлтийн төлөв хаана харагдах вэ?',
    answer: '"Хүсэлт" хэсэгт илгээсэн хүсэлтүүд болон шийдвэрлэлтийн явц харагдана.',
  },
  {
    question: 'Хорооны ажилтан хүсэлтийг яаж хардаг вэ?',
    answer: 'Ажилтны эрхээр нэвтэрвэл "Хүсэлт" хэсэгт иргэдийн илгээсэн хүсэлтүүд харагдана.',
  },
  {
    question: 'Нууц үгээ яаж солих вэ?',
    answer: 'Профайл > Профайл засах хэсэг рүү орж одоогийн нууц үг болон шинэ нууц үгээ оруулна.',
  },
  {
    question: 'Дахивар, хог авах хуваарь хаана байна?',
    answer: '"Дахивар" хэсэгт материалын мэдээлэл, хог авах хуваарь, цэгүүдийн мэдээлэл байна.',
  },
  {
    question: 'Апп ажиллахгүй бол яах вэ?',
    answer: 'Интернэт холболт болон backend server асаалттай эсэхийг шалгаарай. Expo Go дээр backend URL нь laptop-ийн IP байх ёстой.',
  },
];

export default function FaqChatbotScreen() {
  const router = useRouter();
  const { colors, fontScale, darkMode } = useAppSettings();
  const s = useMemo(() => createStyles(colors, fontScale), [colors, fontScale]);
  const [messages, setMessages] = useState([
    {
      id: 'hello',
      from: 'bot',
      text: 'Сайн байна уу? Доорх асуултаас сонгоод хурдан хариулт аваарай.',
    },
  ]);

  function askFaq(faq) {
    setMessages((current) => [
      ...current,
      { id: `${Date.now()}-q`, from: 'user', text: faq.question },
      { id: `${Date.now()}-a`, from: 'bot', text: faq.answer },
    ]);
  }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <StatusBar barStyle={darkMode ? 'light-content' : 'dark-content'} backgroundColor={colors.bg} />

      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>FAQ chatbot</Text>
          <Text style={s.subtitle}>Түгээмэл асуулт, хариулт</Text>
        </View>
      </View>

      <ScrollView style={s.chat} contentContainerStyle={s.chatContent} showsVerticalScrollIndicator={false}>
        {messages.map((message) => (
          <View key={message.id} style={[s.bubble, message.from === 'user' ? s.userBubble : s.botBubble]}>
            <Text style={[s.bubbleText, message.from === 'user' && s.userBubbleText]}>{message.text}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={s.quickWrap}>
        <Text style={s.quickTitle}>Асуулт сонгох</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.quickList}>
          {FAQS.map((faq) => (
            <TouchableOpacity key={faq.question} style={s.quickChip} onPress={() => askFaq(faq)} activeOpacity={0.8}>
              <Ionicons name="chatbubble-ellipses-outline" size={15} color={colors.primary} />
              <Text style={s.quickText}>{faq.question}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

function createStyles(C, scale) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: C.bg },
    header: {
      flexDirection: 'row', alignItems: 'center', gap: 12,
      paddingHorizontal: 16, paddingTop: 12, paddingBottom: 14,
      borderBottomWidth: 1, borderBottomColor: C.border, backgroundColor: C.card,
    },
    backBtn: { padding: 4 },
    title: { fontSize: 20 * scale, fontWeight: '700', color: C.text },
    subtitle: { fontSize: 12.5 * scale, color: C.sub, marginTop: 2 },
    chat: { flex: 1 },
    chatContent: { padding: 16, gap: 10 },
    bubble: { maxWidth: '86%', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 11 },
    botBubble: { alignSelf: 'flex-start', backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
    userBubble: { alignSelf: 'flex-end', backgroundColor: C.primary },
    bubbleText: { fontSize: 14 * scale, color: C.text, lineHeight: 20 * scale },
    userBubbleText: { color: '#fff', fontWeight: '500' },
    quickWrap: {
      backgroundColor: C.card, borderTopWidth: 1, borderTopColor: C.border,
      paddingTop: 12, paddingBottom: 14,
    },
    quickTitle: { fontSize: 13 * scale, fontWeight: '700', color: C.text, marginHorizontal: 16, marginBottom: 10 },
    quickList: { paddingHorizontal: 16, gap: 8 },
    quickChip: {
      flexDirection: 'row', alignItems: 'center', gap: 6,
      maxWidth: 220, paddingHorizontal: 12, paddingVertical: 9,
      borderRadius: 18, backgroundColor: C.soft, borderWidth: 1, borderColor: C.border,
    },
    quickText: { fontSize: 12.5 * scale, color: C.text, fontWeight: '500' },
  });
}
