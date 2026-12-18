# AURA-9 — App Android, iOS e web

App completo da AURA-9 (IA adulta superinteligente), feito com React Native + Expo + TypeScript.

## O que o app faz

- **Conversa** com a AURA-9 em pt-BR, no formato Faísca → Como eu vejo → Próximo passo
- **Offline de verdade**: base local responde saudação, identidade, ideias, planos,
  estudos, código/bugs, dinheiro, cálculos e mais — sem internet e sem chave
- **Modo conectado opcional**: Groq (grátis), OpenAI, OpenRouter, Ollama local ou
  endpoint personalizado compatível com OpenAI; a chave fica no cofre do aparelho
  (SecureStore no Android/iOS, sessionStorage na web) e só vai para o provedor escolhido
- **5 modos**: Analista, Tutora, Criadora, Programadora e Estrategista
- **Memória local**: fatos que você salva ficam no aparelho e viram contexto
- Conversa, memória, modo e ajustes persistem entre aberturas

## Rodar

```bash
npm install
npm start          # Expo Go / emulador
npm run web        # navegador
npm test           # testes do cérebro offline
npm run typecheck
npm run export:web # build web (GitHub Pages)
```

## APK Android

Workflow **Android Preview APK** (Actions → Run workflow) gera o APK instalável
direto e publica na Release `android-preview-<número>` como `aura-9.apk`
(assinatura debug, uso interno). Para Play Store: `eas build --platform android
--profile production` (AAB) com conta Play Console.

## iPhone

Web pelo Safari (GitHub Pages) ou TestFlight/App Store com conta Apple Developer:
`eas build --platform ios --profile production`. Bundle `br.com.aura9.app`,
sem coleta de dados nem rastreamento (privacy manifest incluído).

## Privacidade

Sem conta, sem servidor próprio, sem rastreamento. Dados só no aparelho.
No modo conectado, suas mensagens vão para o provedor que você escolheu,
com a sua chave.
