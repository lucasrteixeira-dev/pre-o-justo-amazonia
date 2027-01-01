// Rode com: node --test teste.js
const test = require("node:test");
const assert = require("node:assert");
const { calcularPreco, converterNumero, produtoValido, textoCompartilhar } = require("./js/script.js");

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

test("divisão não exata arredonda a unidade para cima, em centavos", () => {
  const r = calcularPreco({ ...base, material: 100, embalagem: 0, outros: 0, horas: 0, margem: 0, reinvestimento: 0, quantidade: 3 });
  assert.strictEqual(r.precoUnidade, 33.34);
});

test("margem 0, floresta 100% e valores decimais", () => {
  const r = calcularPreco({ ...base, material: 10.5, embalagem: 0.25, outros: 0, horas: 1.5, margem: 0, reinvestimento: 100, quantidade: 1 });
  assert.strictEqual(r.lucro, 0);
  assert.strictEqual(r.reinvestimento, 25.75);
  assert.strictEqual(r.precoLote, 51.5);
  assert.strictEqual(r.precoUnidade, 51.5);
});

test("converte número com vírgula ou ponto e recusa formatos ambíguos", () => {
  for (const [texto, numero] of [["12,50", 12.5], ["12.5", 12.5], ["1.234,56", 1234.56], ["1.234.567,8", 1234567.8], [" 7 ", 7], ["-3", -3]]) {
    assert.strictEqual(converterNumero(texto), numero, texto);
  }
  for (const texto of ["", "1.234", "1,234.56", "1e3", "0x10", "Infinity", "abc", "12,"]) {
    assert.ok(Number.isNaN(converterNumero(texto)), texto);
  }
});

test("item salvo inválido é recusado", () => {
  const ok = { nome: "Açaí", quantidade: 10, precoUnidade: 6.3, precoLote: 63 };
  assert.ok(produtoValido(ok));
  for (const ruim of [null, {}, "x", { ...ok, nome: 1 }, { ...ok, precoLote: null }, { ...ok, precoUnidade: "6" }]) {
    assert.ok(!produtoValido(ruim), JSON.stringify(ruim));
  }
});

test("texto para compartilhar traz nome, unidade e lote", () => {
  const p = { nome: "Açaí", quantidade: 10, precoUnidade: 6.3, precoLote: 63 };
  assert.strictEqual(textoCompartilhar(p, (v) => "R$ " + v), "Açaí: R$ 6.3 por unidade (lote de 10: R$ 63).");
});
