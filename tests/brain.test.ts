import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MODES, SYSTEM_PROMPT, offlineReply, safeCalc } from '../src/brain';

test('persona é adulta, nunca menor', () => {
  assert.match(SYSTEM_PROMPT, /adulta/);
  assert.match(SYSTEM_PROMPT, /nunca criança ou menor/);
});

test('cinco modos definidos', () => {
  assert.equal(MODES.length, 5);
});

test('calculadora segura', () => {
  assert.equal(safeCalc('15% de 240'.replace('% de ', '/100*')), 36);
  assert.equal(safeCalc('2+3*4'), 14);
  assert.equal(safeCalc('abc'), null);
  assert.equal(safeCalc('1; process.exit()'), null);
});

test('resposta de cálculo', () => {
  assert.match(offlineReply('Quanto é 2+3*4?'), /14/);
});

test('saudação e identidade', () => {
  assert.match(offlineReply('oi'), /AURA-9/);
  assert.match(offlineReply('quem é você?'), /Faísca/);
});

test('memória listada', () => {
  assert.match(offlineReply('o que você sabe sobre mim?', 'analista', ['Estuda Java']), /Estuda Java/);
  assert.match(offlineReply('lembra de mim?'), /Ainda não guardei/);
});

test('temas principais respondem no formato', () => {
  for (const q of ['me dá uma ideia', 'plano de estudos', 'bug no meu código Java', 'como ganhar dinheiro']) {
    assert.match(offlineReply(q), /Faísca/, q);
  }
});

test('fallback usa o modo', () => {
  assert.match(offlineReply('fala sobre buracos negros', 'tutora'), /Tutora/);
});
