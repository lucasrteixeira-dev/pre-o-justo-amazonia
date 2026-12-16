// Rode com: node --test teste.js
const test = require("node:test");
const assert = require("node:assert");
const { calcularPreco } = require("./js/script.js");

const base = {
  material: 20, embalagem: 5, outros: 5, horas: 2, valorHora: 10,
  margem: 20, reinvestimento: 5, quantidade: 10,
};

test("transporte e outros custos entram na soma", () => {
  const r = calcularPreco(base);
  assert.strictEqual(r.custos, 30);
  assert.strictEqual(r.custoTotal, 50);
  assert.strictEqual(r.precoLote, 63);
  assert.strictEqual(r.precoUnidade, 6.3);
});

test("as quatro partes somam o preço do lote e 100%", () => {
  const r = calcularPreco(base);
  const soma = r.custos + r.trabalho + r.lucro + r.reinvestimento;
  assert.ok(Math.abs(soma - r.precoLote) < 1e-9);
  const pct = Object.values(r.porcentagens).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(pct - 100) < 1e-9);
  assert.ok(Math.abs(r.porcentagens.custos - (30 / 63) * 100) < 1e-9);
});

test("preço zero não divide por zero", () => {
  const r = calcularPreco({ ...base, material: 0, embalagem: 0, outros: 0, horas: 0 });
  assert.deepStrictEqual(r.porcentagens, { custos: 0, trabalho: 0, lucro: 0, reinvestimento: 0 });
});
