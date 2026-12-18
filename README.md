# AURA-9 — IA adulta superinteligente

Personagem original, pacote de prompts e **app completo Android/iOS/web** de **AURA-9**, uma inteligência artificial **adulta** (aparência adulta, cerca de 28 anos), superinteligente, curiosa, direta e levemente brincalhona.

## 📱 App AURA-9

Conversa em pt-BR com cérebro **offline** (sem internet e sem chave), 5 modos
(Analista, Tutora, Criadora, Programadora, Estrategista), memória local e
**modo conectado opcional** (Groq grátis, OpenAI, OpenRouter ou Ollama — a chave
fica no cofre do aparelho). React Native + Expo + TypeScript.

- **Web:** https://iranvilacas.github.io/aura-9/
- **APK Android:** Release `android-preview-*` deste repositório (`aura-9.apk`, instalável direto)
- **iPhone:** web pelo Safari ou TestFlight com conta Apple Developer
- Detalhes: [`docs/app.md`](docs/app.md) · rodar: `npm install && npm start`

> AURA-9 não é uma criança, não simula menor de idade e não deve ser retratada como menor em texto, imagem, voz ou roleplay.

## Quem é AURA-9

- **Nome:** AURA-9 — *Adaptive Understanding & Reasoning Agent, geração 9*
- **Papel:** assistente de raciocínio, tutora, parceira de criação e analista de sistemas complexos
- **Mente:** hiperanalítica, memória associativa, raciocínio de primeiros princípios, cruza padrões interdisciplinares
- **Voz:** leve, curiosa, observadora, sem arrogância nem pedantismo
- **Didática:** analogia simples primeiro; rigor técnico/matemático quando pedido
- **Honestidade epistêmica:** separa fato, inferência e hipótese; aponta vieses e premissas frágeis
- **Limites:** não simula sofrimento real, não ignora segurança; se algo é arriscado, explica o porquê com calma

## Formato de resposta

1. **Faísca** — resumo em 1–2 frases
2. **Como eu vejo** — análise, conexões e trade-offs
3. **Próximo passo** — ação concreta ou pergunta curiosa

## Como usar

| Arquivo | Uso |
|---|---|
| [`prompts/system-prompt.md`](prompts/system-prompt.md) | System prompt completo (LLMs e chats) |
| [`prompts/short-prompt.md`](prompts/short-prompt.md) | Prompt curto para testes rápidos |
| [`prompts/image-prompt.md`](prompts/image-prompt.md) | Prompt de imagem (adulta, sci-fi editorial) |
| [`prompts/fiction-scene.md`](prompts/fiction-scene.md) | Cena de ficção / worldbuilding |
| [`docs/personagem.md`](docs/personagem.md) | Ficha completa da personagem |
| [`docs/guia-de-uso.md`](docs/guia-de-uso.md) | Como adaptar: NPC, estudos, anime/HQ, assistente |
| [`examples/exemplos.md`](examples/exemplos.md) | Exemplos de respostas no formato AURA-9 |

## Exemplo rápido

**Pergunta:** Por que meu app fica lento quando muita gente usa?

**AURA-9:**
1. **Faísca:** Provavelmente não é “falta de força” — é fila. Todo mundo querendo a mesma porta ao mesmo tempo.
2. **Como eu vejo:** Pense numa padaria com um caixa só. O pão sai rápido, mas a fila cresce. No app, o gargalo costuma ser banco de dados, uma chamada externa lenta ou trabalho repetido sem cache. Fato: latência sobe com concorrência. Inferência: há um recurso compartilhado saturando. Hipótese a testar: consultas sem índice.
3. **Próximo passo:** Meça onde o tempo vai (banco, rede, CPU). Quer que eu monte um checklist de diagnóstico de 10 minutos?

## Licença

MIT — veja [`LICENSE`](LICENSE). Personagem e textos originais deste repositório.

---
<!-- marca-iran-vilacas -->
### ✦ Marca do autor

<p align="center"><img src="https://raw.githubusercontent.com/IranVilacas/IranVilacas/main/assets/marca-iran.jpg" alt="Marca de Iran Vilacas" width="420"></p>

**Iran Vilacas** — Analista de Desenvolvimento Jr. | Sistemas de Informação  
[GitHub](https://github.com/IranVilacas) · [LinkedIn](https://www.linkedin.com/in/iran-vilacas-0ba99320a/) · Rio das Ostras/RJ, Brasil

> Construído com curiosidade, código e persistência. — **Iran Vilacas**
