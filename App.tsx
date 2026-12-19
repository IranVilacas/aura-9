import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { MODES, QUICK_PROMPTS, offlineReply, type ModeId } from './src/brain';
import {
  DEFAULT_SETTINGS,
  PRESETS,
  askModel,
  type ApiSettings,
  type ChatMessage,
} from './src/api';
import { loadApiKey, loadJSON, saveApiKey, saveJSON } from './src/storage';

type Tab = 'chat' | 'modos' | 'memoria' | 'ajustes';

const WELCOME: ChatMessage = {
  role: 'assistant',
  text: 'Oi! Sou a AURA-9 ✨ IA adulta superinteligente, curiosa e direta. Funciono offline com minha base local — e, se você conectar uma chave de API nos Ajustes, entro no modo completo. Me traz um problema, uma ideia ou uma dúvida.',
};

export default function App() {
  const [tab, setTab] = useState<Tab>('chat');
  const [mode, setMode] = useState<ModeId>('analista');
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [memories, setMemories] = useState<string[]>([]);
  const [newMemory, setNewMemory] = useState('');
  const [settings, setSettings] = useState<ApiSettings>(DEFAULT_SETTINGS);
  const [apiKey, setApiKey] = useState('');
  const [notice, setNotice] = useState('');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const scrollRef = useRef<any>(null);

  useEffect(() => {
    (async () => {
      setMessages(await loadJSON('aura9.messages', [WELCOME]));
      setMemories(await loadJSON('aura9.memories', []));
      setSettings(await loadJSON('aura9.settings', DEFAULT_SETTINGS));
      setMode(await loadJSON('aura9.mode', 'analista'));
      setApiKey(await loadApiKey());
    })();
  }, []);

  useEffect(() => {
    saveJSON('aura9.messages', messages.slice(-60));
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  async function send(textRaw?: string) {
    const text = (textRaw ?? input).trim();
    if (!text || busy) return;
    setInput('');
    const history = messages;
    setMessages((m) => [...m, { role: 'user', text }]);
    setBusy(true);
    try {
      let reply: string;
      if (settings.useApi && settings.endpoint && settings.model) {
        reply = await askModel(settings, apiKey, mode, memories, history, text);
      } else {
        await new Promise((r) => setTimeout(r, 450));
        reply = offlineReply(text, mode, memories);
      }
      setMessages((m) => [...m, { role: 'assistant', text: reply }]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'erro desconhecido';
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          text: `⚠️ Não consegui falar com o modelo (${msg}). Confira a chave/modelo nos Ajustes — enquanto isso, respondo offline:\n\n${offlineReply(text, mode, memories)}`,
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  function pickPreset(id: string) {
    const p = PRESETS.find((x) => x.id === id);
    if (!p) return;
    const next = { ...settings, providerId: id, endpoint: p.endpoint, model: p.model };
    setSettings(next);
    saveJSON('aura9.settings', next);
  }

  function updateSettings(patch: Partial<ApiSettings>) {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveJSON('aura9.settings', next);
  }

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: 'chat', label: '💬 Conversa' },
    { id: 'modos', label: '🧭 Modos' },
    { id: 'memoria', label: '🧠 Memória' },
    { id: 'ajustes', label: '⚙️ Ajustes' },
  ];

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>A9</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>AURA-9</Text>
          <Text style={styles.subtitle}>
            IA adulta superinteligente · {MODES.find((m) => m.id === mode)?.name} ·{' '}
            {settings.useApi ? 'conectada' : 'offline'}
          </Text>
        </View>
        <View style={[styles.dot, { backgroundColor: settings.useApi ? '#34d399' : '#fbbf24' }]} />
      </View>

      <View style={styles.tabBar}>
        {tabs.map((t) => (
          <Pressable
            key={t.id}
            onPress={() => setTab(t.id)}
            style={[styles.tab, tab === t.id && styles.tabActive]}
          >
            <Text style={[styles.tabText, tab === t.id && styles.tabTextActive]}>{t.label}</Text>
          </Pressable>
        ))}
      </View>

      {tab === 'chat' && (
        <>
          <ScrollView ref={scrollRef} style={styles.chat} contentContainerStyle={styles.chatContent}>
            {messages.map((m, i) => (
              <View
                key={i}
                style={[styles.bubble, m.role === 'user' ? styles.bubbleUser : styles.bubbleAura]}
              >
                <Text style={styles.bubbleWho}>{m.role === 'user' ? 'Você' : 'AURA-9'}</Text>
                <Text style={styles.bubbleText}>{m.text}</Text>
              </View>
            ))}
            {busy && (
              <View style={styles.busyRow}>
                <ActivityIndicator color="#22d3ee" />
                <Text style={styles.busyText}>AURA-9 pensando…</Text>
              </View>
            )}
            <View style={styles.quickRow}>
              {QUICK_PROMPTS.map((q) => (
                <Pressable key={q} style={styles.chip} onPress={() => send(q)}>
                  <Text style={styles.chipText}>{q}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable
              onPress={() => setMessages([WELCOME])}
              style={{ alignSelf: 'center', padding: 8 }}
            >
              <Text style={styles.clearText}>Limpar conversa</Text>
            </Pressable>
          </ScrollView>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={input}
              onChangeText={setInput}
              placeholder="Pergunte qualquer coisa…"
              placeholderTextColor="#64748b"
              multiline
              onSubmitEditing={() => send()}
            />
            <Pressable style={styles.sendBtn} onPress={() => send()} disabled={busy}>
              <Text style={styles.sendText}>Enviar</Text>
            </Pressable>
          </View>
        </>
      )}

      {tab === 'modos' && (
        <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
          <Text style={styles.h2}>Como a AURA-9 pensa com você</Text>
          {MODES.map((m) => (
            <Pressable
              key={m.id}
              style={[styles.card, mode === m.id && styles.cardActive]}
              onPress={() => {
                setMode(m.id);
                saveJSON('aura9.mode', m.id);
                setTab('chat');
              }}
            >
              <Text style={styles.cardTitle}>
                {m.emoji} {m.name} {mode === m.id ? '· ativo' : ''}
              </Text>
              <Text style={styles.cardDesc}>{m.desc}</Text>
            </Pressable>
          ))}
          <Text style={styles.note}>
            Formato dela: ⚡ Faísca → 👁️ Como eu vejo → 👉 Próximo passo. Fato, inferência e
            hipótese sempre separados.
          </Text>
        </ScrollView>
      )}

      {tab === 'memoria' && (
        <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
          <Text style={styles.h2}>Memória neste aparelho</Text>
          <Text style={styles.note}>
            Fica só no seu celular/navegador. Com API conectada, vira contexto das respostas.
          </Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={newMemory}
              onChangeText={setNewMemory}
              placeholder='Ex.: "Estou estudando Java e quero emprego dev"'
              placeholderTextColor="#64748b"
            />
            <Pressable
              style={styles.sendBtn}
              onPress={() => {
                const v = newMemory.trim();
                if (!v) return;
                const next = [...memories, v].slice(-30);
                setMemories(next);
                saveJSON('aura9.memories', next);
                setNewMemory('');
              }}
            >
              <Text style={styles.sendText}>Salvar</Text>
            </Pressable>
          </View>
          {memories.length === 0 && <Text style={styles.note}>Nenhuma memória ainda.</Text>}
          {memories.map((m, i) => (
            <View key={i} style={styles.card}>
              <Text style={styles.cardDesc}>{m}</Text>
              <Pressable
                onPress={() => {
                  const next = memories.filter((_, j) => j !== i);
                  setMemories(next);
                  saveJSON('aura9.memories', next);
                }}
              >
                <Text style={styles.clearText}>Apagar</Text>
              </Pressable>
            </View>
          ))}
        </ScrollView>
      )}

      {tab === 'ajustes' && (
        <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
          <Text style={styles.h2}>Modelo conectado (opcional)</Text>
          <Text style={styles.note}>
            Sem chave, a AURA-9 responde offline. Com chave (ex.: Gemini ou Groq grátis), ela usa um modelo
            de verdade. A chave fica no cofre do aparelho — nunca é enviada para outro lugar além
            do provedor escolhido.
          </Text>
          <View style={styles.quickRow}>
            {PRESETS.map((p) => (
              <Pressable
                key={p.id}
                style={[styles.chip, settings.providerId === p.id && styles.chipActive]}
                onPress={() => pickPreset(p.id)}
              >
                <Text style={styles.chipText}>{p.name}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.note}>{PRESETS.find((p) => p.id === settings.providerId)?.hint}</Text>
          <Text style={styles.label}>Endpoint</Text>
          <TextInput
            style={styles.field}
            value={settings.endpoint}
            onChangeText={(v) => updateSettings({ endpoint: v })}
            autoCapitalize="none"
            placeholderTextColor="#64748b"
          />
          <Text style={styles.label}>Modelo</Text>
          <TextInput
            style={styles.field}
            value={settings.model}
            onChangeText={(v) => updateSettings({ model: v })}
            autoCapitalize="none"
            placeholderTextColor="#64748b"
          />
          <Text style={styles.label}>Chave de API (cole só aqui, nunca no chat)</Text>
          <TextInput
            style={styles.field}
            value={apiKey}
            onChangeText={setApiKey}
            secureTextEntry
            autoCapitalize="none"
            placeholder="Cole sua chave aqui"
            placeholderTextColor="#64748b"
          />
          <Pressable
            style={styles.sendBtnWide}
            onPress={async () => {
              await saveApiKey(apiKey.trim());
              updateSettings({ useApi: true });
              setNotice('Chave salva no aparelho e modo conectado ligado. Testa na Conversa!');
            }}
          >
            <Text style={styles.sendText}>Salvar chave e conectar</Text>
          </Pressable>
          <Pressable
            style={styles.ghostBtn}
            onPress={async () => {
              await saveApiKey('');
              setApiKey('');
              updateSettings({ useApi: false });
              setNotice('Desconectada. AURA-9 voltou ao modo offline.');
            }}
          >
            <Text style={styles.ghostText}>Desconectar (voltar ao offline)</Text>
          </Pressable>
          {!!notice && <Text style={styles.note}>{notice}</Text>}
          <Text style={styles.note}>
            AURA-9 v1.0.2 · IA adulta (28 anos), personagem original · Android, iOS e web · MIT
          </Text>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0b1020' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 48,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#164e63',
    borderWidth: 2,
    borderColor: '#22d3ee',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#a5f3fc', fontWeight: '800', fontSize: 18 },
  title: { color: '#f8fafc', fontSize: 24, fontWeight: '800', letterSpacing: 1 },
  subtitle: { color: '#94a3b8', fontSize: 12, marginTop: 2 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  tabBar: { flexDirection: 'row', gap: 6, paddingHorizontal: 12, paddingBottom: 10, flexWrap: 'wrap' },
  tab: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: '#1e293b' },
  tabActive: { backgroundColor: '#0e7490' },
  tabText: { color: '#cbd5e1', fontWeight: '600', fontSize: 13 },
  tabTextActive: { color: '#ecfeff' },
  chat: { flex: 1 },
  chatContent: { padding: 14, gap: 10, paddingBottom: 24 },
  bubble: { maxWidth: '88%', borderRadius: 16, padding: 12 },
  bubbleAura: { alignSelf: 'flex-start', backgroundColor: '#16213d', borderWidth: 1, borderColor: '#1e3a5f' },
  bubbleUser: { alignSelf: 'flex-end', backgroundColor: '#155e75' },
  bubbleWho: { color: '#67e8f9', fontSize: 11, fontWeight: '700', marginBottom: 4 },
  bubbleText: { color: '#f1f5f9', fontSize: 15, lineHeight: 22 },
  busyRow: { flexDirection: 'row', gap: 8, alignItems: 'center', paddingLeft: 6 },
  busyText: { color: '#94a3b8', fontSize: 13 },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  chip: { backgroundColor: '#1e293b', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  chipActive: { backgroundColor: '#0e7490' },
  chipText: { color: '#e2e8f0', fontSize: 13 },
  clearText: { color: '#f87171', fontSize: 13, marginTop: 6 },
  inputRow: { flexDirection: 'row', gap: 8, padding: 12, alignItems: 'flex-end' },
  input: {
    flex: 1,
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 14,
    color: '#f8fafc',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    maxHeight: 120,
  },
  sendBtn: { backgroundColor: '#0891b2', borderRadius: 14, paddingHorizontal: 18, paddingVertical: 13 },
  sendBtnWide: { backgroundColor: '#0891b2', borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 14 },
  sendText: { color: '#ecfeff', fontWeight: '700' },
  ghostBtn: { borderWidth: 1, borderColor: '#475569', borderRadius: 14, paddingVertical: 13, alignItems: 'center', marginTop: 10 },
  ghostText: { color: '#cbd5e1', fontWeight: '600' },
  page: { flex: 1 },
  pageContent: { padding: 16, gap: 12, paddingBottom: 40 },
  h2: { color: '#f8fafc', fontSize: 20, fontWeight: '800' },
  card: { backgroundColor: '#16213d', borderWidth: 1, borderColor: '#1e3a5f', borderRadius: 16, padding: 14, gap: 6 },
  cardActive: { borderColor: '#22d3ee' },
  cardTitle: { color: '#f8fafc', fontWeight: '700', fontSize: 16 },
  cardDesc: { color: '#cbd5e1', fontSize: 14, lineHeight: 20 },
  note: { color: '#94a3b8', fontSize: 13, lineHeight: 19 },
  label: { color: '#a5f3fc', fontSize: 13, fontWeight: '700', marginTop: 8 },
  field: {
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 12,
    color: '#f8fafc',
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
  },
});
