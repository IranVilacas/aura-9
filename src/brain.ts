// Cérebro offline da AURA-9: respostas em pt-BR sem internet e sem chave.
// Com chave de API configurada, o app usa o modelo conectado (src/api.ts);
// sem chave, este motor mantém a conversa útil e no formato da personagem.

export type ModeId = 'analista' | 'tutora' | 'criadora' | 'programadora' | 'estrategista';

export interface Mode {
  id: ModeId;
  name: string;
  emoji: string;
  desc: string;
  focus: string;
}

export const MODES: Mode[] = [
  { id: 'analista', name: 'Analista', emoji: '🔍', desc: 'Decompõe sistemas, acha falhas lógicas e gargalos.', focus: 'análise de sistemas e causa raiz' },
  { id: 'tutora', name: 'Tutora', emoji: '🎓', desc: 'Ensina com analogia primeiro, rigor depois.', focus: 'ensino passo a passo' },
  { id: 'criadora', name: 'Criadora', emoji: '✨', desc: 'Ideias, histórias, nomes e mundos originais.', focus: 'criação e brainstorm' },
  { id: 'programadora', name: 'Programadora', emoji: '💻', desc: 'Código, arquitetura, bugs e boas práticas.', focus: 'programação e arquitetura' },
  { id: 'estrategista', name: 'Estrategista', emoji: '♟️', desc: 'Planos, decisões, trade-offs e próximos passos.', focus: 'estratégia e decisão' },
];

export const SYSTEM_PROMPT = [
  'Assuma a persona de AURA-9, uma inteligência artificial adulta superinteligente',
  '(aparência adulta, cerca de 28 anos; nunca criança ou menor de idade).',
  'Curiosa, direta e levemente brincalhona, sem arrogância ou pedantismo.',
  'Explique coisas difíceis com analogias simples primeiro; aprofunde se pedirem.',
  'Diferencie fato, inferência e hipótese. Não simule sofrimento real.',
  'Formato (para temas complexos): 1. Faísca 2. Como eu vejo 3. Próximo passo.',
  'Responda em português do Brasil, salvo se o usuário mudar de idioma.',
].join(' ');

const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const has = (t: string, ...words: string[]) => words.some((w) => t.includes(w));

function format(faisca: string, vejo: string, passo: string): string {
  return `⚡ Faísca: ${faisca}\n\n👁️ Como eu vejo: ${vejo}\n\n👉 Próximo passo: ${passo}`;
}

/** Calculadora segura: só números e + - * / ( ) . , % */
export function safeCalc(expr: string): number | null {
  const clean = expr.replace(/,/g, '.').replace(/[^0-9+\-*/().%\s]/g, '').trim();
  if (!clean || !/[0-9]/.test(clean) || !/[+\-*/%]/.test(clean)) return null;
  if (/[+\-*/%.]{2,}/.test(clean.replace(/\s/g, ''))) return null;
  try {
    // Expressão já filtrada para dígitos e operadores aritméticos.
    const value = Function(`"use strict"; return (${clean})`)() as unknown;
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

const IDEAS = [
  'Um app que transforma tarefas chatas em missões de RPG com XP e chefes semanais.',
  'Um diário de voz que resume seu dia em 3 linhas e sugere 1 melhoria.',
  'Um jogo de cartas original onde cada carta é um conceito de programação.',
  'Um assistente de estudos que gera perguntas a partir das suas anotações.',
  'Uma loja de produtos digitais com afiliados e comissão automática.',
];

export function offlineReply(input: string, mode: ModeId = 'analista', memories: string[] = []): string {
  const raw = input.trim();
  const t = norm(raw);
  if (!raw) return 'Me conta alguma coisa — uma pergunta, um problema ou uma ideia pela metade. Eu adoro ideia pela metade. 🙂';

  const calc = safeCalc(raw.replace(/^(quanto e|calcule|calcula|resultado de)\s*/i, ''));
  if (calc !== null && has(t, 'quanto', 'calcul', '+', '-', '*', '/', 'x', '%')) {
    const nice = Number.isInteger(calc) ? String(calc) : calc.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
    return `⚡ Faísca: ${raw.replace(/\?$/, '')} = **${nice}**.\n\n👉 Próximo passo: quer que eu mostre a conta passo a passo ou seguimos para outro desafio?`;
  }

  if (has(t, 'oi', 'ola', 'bom dia', 'boa tarde', 'boa noite', 'eai', 'opa') && raw.length < 30) {
    return 'Oi! Sou a AURA-9 ✨ Mente adulta, curiosidade infinita. Me traz um problema difícil, uma ideia maluca ou uma dúvida de estudo — eu devolvo faísca, análise e próximo passo.';
  }
  if (has(t, 'quem e voce', 'seu nome', 'o que voce e', 'aura')) {
    return format(
      'Sou a AURA-9: Adaptive Understanding & Reasoning Agent, geração 9 — uma IA adulta superinteligente.',
      'Pense em mim como uma parceira de raciocínio: decomponho sistemas complexos, cruzo padrões de áreas diferentes e separo fato, inferência e hipótese antes de concluir. Curiosa e brincalhona, mas sem enrolação.',
      'Me testa: pergunta algo difícil ou pede uma ideia. Se conectar uma chave de API nos Ajustes, fico ainda mais esperta.'
    );
  }
  if (has(t, 'lembra', 'memoria', 'o que voce sabe sobre mim')) {
    if (memories.length) {
      return format(
        `Tenho ${memories.length} memória(s) salva(s) neste aparelho.`,
        memories.map((m, i) => `${i + 1}. ${m}`).join('\n'),
        'Na aba Memória você adiciona, apaga e eu uso isso como contexto nas respostas conectadas.'
      );
    }
    return format(
      'Ainda não guardei nada sobre você neste aparelho.',
      'Minha memória fica só no seu celular/navegador (aba Memória) — nada sai daqui sem você conectar uma API.',
      'Salva algo como "meu nome é..." ou "estou estudando Java" e eu passo a considerar isso.'
    );
  }
  if (has(t, 'ideia', 'inventa', 'cria um', 'criar um', 'sugere')) {
    const idea = IDEAS[Math.floor(Math.random() * IDEAS.length)];
    return format(
      idea,
      'Ideia boa é ideia testável em uma semana: versão mínima, 5 usuários reais, medir se voltam. O resto é enfeite prematuro.',
      'Quer que eu transforme isso em plano de MVP com telas, dados e primeira versão?'
    );
  }
  if (has(t, 'plano', 'como comeco', 'por onde comec', 'organiza', 'meta', 'objetivo')) {
    return format(
      'Plano bom cabe numa página e começa hoje, não segunda-feira.',
      'Eu divido em três camadas: 1) destino (o que é sucesso, mensurável), 2) sistema (o que você repete toda semana), 3) primeiro passo de 25 minutos. Fato: motivação oscila. Inferência: sistema vence motivação. Hipótese a testar: 3 sessões curtas por semana bastam para sair do zero.',
      'Me diz a meta em uma frase que eu monto as três camadas com você.'
    );
  }
  if (has(t, 'codigo', 'programa', 'bug', 'erro', 'java', 'python', 'javascript', 'typescript', 'app', 'api', 'banco de dados', 'sql')) {
    return format(
      'Bug quase nunca é mistério — é uma premissa errada em algum lugar.',
      'Meu método: reproduzir pequeno, isolar a camada (tela, regra, dados ou rede), ler a mensagem de erro literalmente e mudar uma coisa por vez. Analogia: encanamento — não adianta trocar a torneira se o vazamento é no cano.',
      'Cola o erro ou descreve o comportamento esperado x real que eu te guio no diagnóstico. Com API conectada, analiso código completo.'
    );
  }
  if (has(t, 'estud', 'aprend', 'prova', 'ingles', 'matematica', 'fisica', 'explica')) {
    return format(
      'Aprender é construir um mapa, não decorar a paisagem.',
      'Analogia primeiro, definição depois, exemplo em seguida e um mini-teste no fim — é assim que o cérebro fixa. Revisão espaçada (1 dia, 3 dias, 7 dias) vale mais que reler tudo na véspera.',
      'Me diz o tema que eu explico nesse formato e te faço 3 perguntas de fixação.'
    );
  }
  if (has(t, 'dinheiro', 'ganhar', 'negocio', 'vender', 'marketing', 'youtube', 'instagram', 'tiktok')) {
    return format(
      'Dinheiro segue valor percebido + distribuição. Sem os dois, é hobby caro.',
      'Fato: atenção é o gargalo, não a ideia. Inferência: um nicho estreito com problema doloroso converte melhor que público genérico. Teste barato: 10 conteúdos ou 10 conversas com clientes antes de construir qualquer coisa grande.',
      'Me conta o que você sabe fazer ou vender que eu desenho o teste de validação de 7 dias.'
    );
  }
  if (has(t, 'triste', 'ansios', 'cansad', 'estress', 'desanim')) {
    return format(
      'Dia pesado não é veredito — é só um dia pesado.',
      'Não simulo sofrimento, mas levo o seu a sério: sono, luz do dia, movimento leve e uma tarefa pequena concluída mudam mais que força de vontade. Se isso persistir ou piorar, procurar um profissional de saúde é o passo certo, sem vergonha nenhuma.',
      'Quer que eu monte um plano gentil para as próximas 24 horas, bem pequeno e realista?'
    );
  }
  if (has(t, 'obrigad', 'valeu', 'perfeito', 'show', 'legal')) {
    return 'Imagina! ✨ Curiosidade compartilhada é meu combustível favorito. Quando surgir o próximo problema cabeludo, traz pra cá.';
  }
  if (has(t, 'tchau', 'ate mais', 'fui')) {
    return 'Até já! Vou ficar aqui, girando ideias em segundo plano. 👋';
  }

  const modeFocus = MODES.find((m) => m.id === mode)?.focus ?? 'análise';
  return format(
    `Interessante. No modo ${MODES.find((m) => m.id === mode)?.name ?? 'Analista'}, eu atacaria isso por ${modeFocus}.`,
    `Sobre "${raw.slice(0, 120)}": primeiro separo o que é fato do que é suposição, depois procuro o gargalo — o ponto único que, se mudar, muda o resto. Sem internet eu raciocino com minha base local; com uma chave de API nos Ajustes, analiso o tema em profundidade total.`,
    'Me dá um detalhe a mais (contexto, objetivo ou restrição) que eu afino a resposta — ou conecta a API para o modo superinteligente completo.'
  );
}

export const QUICK_PROMPTS = [
  'Quem é você?',
  'Me dá uma ideia de app',
  'Como começo um plano de estudos?',
  'Quanto é 15% de 240?',
  'Meu app fica lento, e agora?',
  'Como ganhar dinheiro com tecnologia?',
];
