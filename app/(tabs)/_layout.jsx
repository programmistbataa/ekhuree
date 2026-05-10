import { Tabs } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  PanResponder,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAppSettings } from '../../context/AppSettingsContext';

const CHAT_ORANGE = '#F07B3F';

const FAQS = [
  {
    question: 'Ус тасрах мэдээлэл',
    answer: 'Ус тасрах, засварын мэдээлэл Мэдээ хэсэгт нийтлэгдэнэ. Яаралтай мэдэгдэл байвал хамгийн дээр харагдана.',
  },
  {
    question: 'Цахилгааны хязгаарлалт',
    answer: 'Цахилгааны хуваарь болон түр хязгаарлалтын зар Мэдээ хэсэгт орно. Огноо, цаг, хамрах байршлыг шалгаарай.',
  },
  {
    question: 'Дахивар өгөх',
    answer: 'Дахивар хэсгээс материалын төрлөө сонгож, авах хуваарь болон ойролцоох цэгүүдийг харах боломжтой.',
  },
  {
    question: 'Өргөдлийн явц',
    answer: 'Хүсэлт хэсэгт таны илгээсэн хүсэлтийн төлөв харагдана. Ажилтан шинэчилсний дараа хэдэн секундийн дотор өөрчлөгдөнө.',
  },
  {
    question: 'Хорооны ажиллах цаг',
    answer: 'Хорооны төвийн цагийн өөрчлөлт, амралтын өдрийн зар Мэдээ хэсэгт нийтлэгдэнэ.',
  },
  {
    question: 'Нууц үг солих',
    answer: 'Профайл > Профайл засах хэсгээс одоогийн нууц үгээ оруулаад шинэ нууц үгээ хадгална.',
  },
];

function TabIcon({ name, color, size, isMaterial }) {
  if (isMaterial) return <MaterialCommunityIcons name={name} size={size} color={color} />;
  return <Ionicons name={name} size={size} color={color} />;
}

export default function TabsLayout() {
  const { colors, darkMode, fontScale, faqOpen, setFaqOpen, tr } = useAppSettings();

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: darkMode ? '#8FA297' : '#AAAAAA',
          tabBarStyle: {
            backgroundColor: colors.card,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            height: 68,
            paddingBottom: 14,
            paddingTop: 6,
          },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: tr('Нүүр'),
            tabBarIcon: ({ color, size }) => <TabIcon name="home-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="news"
          options={{
            title: tr('Мэдээ'),
            tabBarIcon: ({ color, size }) => <TabIcon name="newspaper-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="recycling"
          options={{
            title: tr('Дахивар'),
            tabBarIcon: ({ color, size }) => <TabIcon name="recycle" size={size} color={color} isMaterial />,
          }}
        />
        <Tabs.Screen
          name="requests"
          options={{
            title: tr('Хүсэлт'),
            tabBarIcon: ({ color, size }) => <TabIcon name="document-text-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="faq-chatbot"
          options={{
            href: null,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: tr('Профайл'),
            tabBarIcon: ({ color, size }) => <TabIcon name="person-outline" size={size} color={color} />,
          }}
        />
      </Tabs>
      <TouchableOpacity
        style={[s.floatingChat, { backgroundColor: CHAT_ORANGE }]}
        activeOpacity={0.85}
        onPress={() => setFaqOpen(true)}
      >
        <Ionicons name="chatbubble-ellipses-outline" size={26} color="#fff" />
      </TouchableOpacity>
      <FaqBottomSheet
        visible={faqOpen}
        onClose={() => setFaqOpen(false)}
        colors={colors}
        darkMode={darkMode}
        fontScale={fontScale}
        tr={tr}
      />
    </>
  );
}

function FaqBottomSheet({ visible, onClose, colors, darkMode, fontScale, tr }) {
  const translateY = useRef(new Animated.Value(500)).current;
  const [messages, setMessages] = useState([
    { id: 'welcome', from: 'bot', text: 'Сайн байна уу? Та юу асуух вэ?' },
  ]);
  const styles = useMemo(() => createSheetStyles(colors, fontScale), [colors, fontScale]);

  const panResponder = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_event, gesture) => gesture.dy > 8,
    onPanResponderMove: (_event, gesture) => {
      if (gesture.dy > 0) {
        translateY.setValue(gesture.dy);
      }
    },
    onPanResponderRelease: (_event, gesture) => {
      if (gesture.dy > 90 || gesture.vy > 0.8) {
        closeSheet();
        return;
      }
      Animated.spring(translateY, { toValue: 0, useNativeDriver: true }).start();
    },
  }), [translateY]);

  useEffect(() => {
    if (visible) {
      translateY.setValue(500);
      Animated.timing(translateY, { toValue: 0, duration: 220, useNativeDriver: true }).start();
    }
  }, [visible, translateY]);

  function closeSheet() {
    Animated.timing(translateY, { toValue: 520, duration: 180, useNativeDriver: true }).start(onClose);
  }

  function chooseQuestion(faq) {
    setMessages((current) => [
      ...current,
      { id: `${Date.now()}-q`, from: 'user', text: faq.question },
      { id: `${Date.now()}-a`, from: 'bot', text: faq.answer },
    ]);
  }

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={closeSheet}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={closeSheet} />
      <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]} {...panResponder.panHandlers}>
        <View style={styles.handle} />
        <View style={styles.header}>
          <View style={styles.botIcon}>
            <Ionicons name="hardware-chip-outline" size={25} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{tr('Smart туслах')}</Text>
            <Text style={styles.subtitle}>{tr('Түгээмэл асуултад автоматаар хариулна.')}</Text>
          </View>
          <TouchableOpacity onPress={closeSheet} style={styles.closeBtn}>
            <Ionicons name="close" size={28} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false}>
          {messages.map((message) => (
            <View key={message.id} style={[styles.bubble, message.from === 'user' ? styles.userBubble : styles.botBubble]}>
              <Text style={[styles.bubbleText, message.from === 'user' && styles.userBubbleText]}>{tr(message.text)}</Text>
            </View>
          ))}

          <Text style={styles.quickTitle}>{tr('Түгээмэл асуултууд:')}</Text>
          <View style={styles.quickWrap}>
            {FAQS.map((faq) => (
              <TouchableOpacity key={faq.question} style={styles.quickChip} onPress={() => chooseQuestion(faq)}>
                <Text style={styles.quickText}>{tr(faq.question)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder={tr('Асуултаа бичнэ үү...')}
            placeholderTextColor={darkMode ? '#8FA297' : '#888'}
            editable={false}
          />
          <TouchableOpacity style={styles.sendBtn}>
            <Ionicons name="send" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
}

const s = StyleSheet.create({
  floatingChat: {
    position: 'absolute',
    right: 18,
    bottom: 86,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
});

function createSheetStyles(C, scale) {
  return StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.34)' },
    sheet: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: '88%',
      backgroundColor: C.bg,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      overflow: 'hidden',
    },
    handle: {
      alignSelf: 'center',
      width: 46,
      height: 5,
      borderRadius: 3,
      backgroundColor: C.border,
      marginTop: 8,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      backgroundColor: C.card,
      paddingHorizontal: 24,
      paddingTop: 16,
      paddingBottom: 18,
      borderBottomWidth: 1,
      borderBottomColor: C.border,
    },
    botIcon: {
      width: 58,
      height: 58,
      borderRadius: 29,
      backgroundColor: CHAT_ORANGE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: { fontSize: 23 * scale, color: CHAT_ORANGE, fontWeight: '700' },
    subtitle: { fontSize: 16 * scale, color: C.sub, marginTop: 4, fontWeight: '500' },
    closeBtn: { padding: 4 },
    body: { flex: 1 },
    bodyContent: { padding: 24, paddingBottom: 30 },
    bubble: {
      maxWidth: '88%',
      paddingHorizontal: 20,
      paddingVertical: 15,
      borderRadius: 18,
      marginBottom: 16,
    },
    botBubble: { alignSelf: 'flex-start', backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
    userBubble: { alignSelf: 'flex-end', backgroundColor: CHAT_ORANGE },
    bubbleText: { fontSize: 17 * scale, color: C.text, lineHeight: 24 * scale },
    userBubbleText: { color: '#fff', fontWeight: '600' },
    quickTitle: { fontSize: 17 * scale, color: C.sub, fontWeight: '700', marginBottom: 12 },
    quickWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    quickChip: {
      borderWidth: 1,
      borderColor: CHAT_ORANGE,
      borderRadius: 22,
      paddingHorizontal: 18,
      paddingVertical: 10,
      backgroundColor: C.card,
    },
    quickText: { fontSize: 16 * scale, color: CHAT_ORANGE, fontWeight: '700' },
    inputBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 18,
      paddingTop: 14,
      paddingBottom: 22,
      backgroundColor: C.card,
      borderTopWidth: 1,
      borderTopColor: C.border,
    },
    input: {
      flex: 1,
      height: 58,
      borderRadius: 29,
      backgroundColor: C.soft,
      color: C.text,
      paddingHorizontal: 20,
      fontSize: 17 * scale,
    },
    sendBtn: {
      width: 58,
      height: 58,
      borderRadius: 29,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: CHAT_ORANGE,
    },
  });
}
