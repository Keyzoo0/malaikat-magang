// Author : Zainul - Engineer PT. Elmecon Multikencana
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DT, Sim, type Baju, type Haz } from '../src/sim.ts';
import { acakDari, denah, Lembur, LEVEL } from '../src/level.ts';
import { JAGO, main } from './bot.ts';

const SEMUA: Haz[] = ['pot', 'durian', 'pisang', 'bola', 'piano', 'awan', 'genangan', 'got', 'kucing', 'bakso'];
const BAJU: Baju[] = ['kemeja', 'daster', 'hujan', 'kebaya', 'astronot', 'blazer'];
const satu = (k: Haz, speed: number) => ({ items: [{ k, x: 10 }], len: 18, speed });

test('tiap rintangan selalu mencelakai bila dibiarkan, tepat satu kali', () => {
  for (const k of SEMUA) for (const v of [1.4, 1.55, 1.75]) {
    const s = main(new Sim(satu(k, v)), null);
    assert.equal(s.mode, 'menang', `${k} @${v}`);
    assert.equal(s.lecet, 1, `${k} @${v} lecet ${s.lecet}`);
  }
});

test('tiap rintangan bisa diatasi dengan semua baju', () => {
  for (const k of SEMUA) for (const b of BAJU) for (const v of [1.4, 1.75]) {
    const s = main(new Sim(satu(k, v), b), JAGO);
    assert.equal(s.mode, 'menang', `${k} baju ${b} @${v}`);
    assert.equal(s.lecet, 0, `${k} baju ${b} @${v}`);
  }
});

test('jas hujan kebal air', () => {
  for (const k of ['awan', 'genangan'] as Haz[]) assert.equal(main(new Sim(satu(k, 1.5), 'hujan'), null).lecet, 0, k);
});

test('semua level tamat dengan nilai penuh oleh pemain jago', () => {
  LEVEL.forEach((l, i) => {
    const s = main(new Sim(denah(l)), JAGO);
    assert.deepEqual(s.nilai(), [true, true, true], `level ${i + 1}: ${s.mode}, lecet ${s.lecet}, pahala ${s.pahala}/${s.total}`);
  });
});

test('semua level gagal bila pemain diam saja', () => {
  LEVEL.forEach((l, i) => assert.equal(main(new Sim(denah(l)), null).mode, 'kalah', `level ${i + 1}`));
});

test('napas habis membuat pusing lalu pulih', () => {
  const s = new Sim({ items: [], len: 99, speed: 1.5 });
  let n = 0;
  while (s.tiup(5, 5, 6, 5)) n++;
  assert.ok(n >= 4 && n <= 5, `tiupan beruntun ${n}`);
  assert.ok(s.pusing > 0);
  assert.equal(s.tiup(5, 5, 6, 5), false);
  for (let i = 0; i < 1.2 / DT; i++) s.step();
  assert.equal(s.pusing, 0);
  assert.ok(s.tiup(5, 5, 6, 5));
});

test('mepet memulihkan napas', () => {
  const s = new Sim(satu('pot', 1.5));
  const o = s.objs[0];
  while (!(o.f === 'jatuh' && o.y < 3.1)) s.step();
  s.napas = 0.5;
  s.tiup(o.x - 0.4, o.y, o.x + 0.4, o.y);
  assert.equal(s.mepet, 1);
  assert.ok(s.napas > 0.55, `napas ${s.napas}`);
  for (let i = 0; i < 3 / DT; i++) s.step();
  assert.equal(s.lecet, 0);
});

test('lembur tak berujung, selalu mungkin, benda tidak menumpuk', () => {
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const lem = new Lembur(acakDari(seed));
    const s = new Sim({ items: lem.lanjut(20), len: 1e9, speed: 1.5 });
    let maks = 0;
    main(s, { ...JAGO, seed }, 150, (q) => { lem.urus(q); maks = Math.max(maks, q.objs.length); });
    assert.ok(s.x > 200, `seed ${seed}: ${s.x.toFixed(0)} m, lecet ${s.lecet}`);
    assert.ok(maks < 120, `benda menumpuk: ${maks}`);
  }
});
