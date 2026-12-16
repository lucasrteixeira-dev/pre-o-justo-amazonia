/* ==========================================================
   Preço Justo Amazônia - JavaScript
   Organização do arquivo:
   1. Cálculo (função pura, sem tocar na página)
   2. Utilitários (formatar dinheiro, validar campos)
   3. Menu do celular
   4. Formulário da calculadora
   5. Lista de produtos salvos
   6. Formulário de contato
   ========================================================== */

/* ---------- 1. CÁLCULO ----------
   Recebe números e devolve números. Por não mexer na página,
   é fácil de testar e de explicar. */
function calcularPreco(dados) {
  const trabalho = dados.horas * dados.valorHora;
  const custos = dados.material + dados.embalagem + dados.outros; // tudo menos a mão de obra
  const custoTotal = custos + trabalho;
  const lucro = custoTotal * (dados.margem / 100);
  const base = custoTotal + lucro;
  const reinvestimento = base * (dados.reinvestimento / 100);
  const precoLote = base + reinvestimento;
  const precoUnidade = precoLote / dados.quantidade;

  // Quanto cada parte representa do preço final (0 quando o preço é zero)
  const parte = (valor) => (precoLote > 0 ? (valor / precoLote) * 100 : 0);
  const porcentagens = {
    custos: parte(custos),
    trabalho: parte(trabalho),
    lucro: parte(lucro),
    reinvestimento: parte(reinvestimento),
  };

  return { custos, trabalho, custoTotal, lucro, reinvestimento, precoLote, precoUnidade, porcentagens };
}

// Permite testar a função no Node sem afetar o navegador
if (typeof module !== "undefined") {
  module.exports = { calcularPreco };
}

/* O restante só roda no navegador (onde existe "document") */
if (typeof document !== "undefined") {

  /* ---------- 2. UTILITÁRIOS ---------- */

  // Transforma 12.5 em "R$ 12,50"
  const formatarReal = (valor) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(valor);

  // Transforma 47.619 em "47,6%"
  const formatarPorcentagem = (valor) =>
    valor.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "%";

  // Mostra a mensagem de erro de um campo (ou limpa, se a mensagem for vazia)
  function mostrarErro(idCampo, mensagem) {
    const campo = document.getElementById(idCampo);
    const aviso = document.getElementById("erro-" + idCampo);
    aviso.textContent = mensagem;
    campo.classList.toggle("invalido", mensagem !== "");
    campo.setAttribute("aria-invalid", mensagem !== "" ? "true" : "false");
  }

  // Valida um campo numérico. Devolve o número, ou null se estiver errado.
  function lerNumero(idCampo, { min = 0, max = Infinity, inteiro = false } = {}) {
    const texto = document.getElementById(idCampo).value.trim();

    // Em campos numéricos, o navegador devolve texto vazio quando o valor é inválido
    const numero = Number(texto);
    if (texto === "" || Number.isNaN(numero)) {
      mostrarErro(idCampo, "Digite um número neste campo.");
      return null;
    }
    if (numero < min) {
      mostrarErro(idCampo, "O valor mínimo é " + min + ".");
      return null;
    }
    if (numero > max) {
      mostrarErro(idCampo, "O valor máximo é " + max + ".");
      return null;
    }
    if (inteiro && !Number.isInteger(numero)) {
      mostrarErro(idCampo, "Use um número inteiro.");
      return null;
    }
    mostrarErro(idCampo, "");
    return numero;
  }

  /* ---------- 3. MENU DO CELULAR ---------- */
  const menuBotao = document.getElementById("menuBotao");
  const menu = document.getElementById("menuPrincipal");

  menuBotao.addEventListener("click", () => {
    const aberto = menu.classList.toggle("aberto");
    menuBotao.setAttribute("aria-expanded", String(aberto)); // avisa leitores de tela
  });

  // Fecha o menu depois de clicar em um link
  menu.addEventListener("click", (evento) => {
    if (evento.target.tagName === "A") {
      menu.classList.remove("aberto");
      menuBotao.setAttribute("aria-expanded", "false");
    }
  });

  document.getElementById("ano").textContent = new Date().getFullYear();

  /* ---------- 4. FORMULÁRIO DA CALCULADORA ---------- */
  const formCalculo = document.getElementById("formCalculo");
  let ultimoResultado = null; // guarda o cálculo atual para o botão "Salvar"

  formCalculo.addEventListener("submit", (evento) => {
    evento.preventDefault(); // impede a página de recarregar

    // Valida o nome
    const nome = document.getElementById("produto").value.trim();
    if (nome.length < 2) {
      mostrarErro("produto", "Escreva o nome do produto (mínimo 2 letras).");
    } else {
      mostrarErro("produto", "");
    }

    // Lê e valida cada número
    const dados = {
      material: lerNumero("material"),
      embalagem: lerNumero("embalagem"),
      outros: lerNumero("outros"),
      horas: lerNumero("horas"),
      valorHora: lerNumero("valorHora"),
      margem: lerNumero("margem", { max: 300 }),
      reinvestimento: lerNumero("reinvestimento", { max: 100 }),
      quantidade: lerNumero("quantidade", { min: 1, inteiro: true }),
    };

    // Se qualquer campo deu erro, para aqui
    const temErro = nome.length < 2 || Object.values(dados).includes(null);
    if (temErro) {
      formCalculo.querySelector(".invalido")?.focus();
      return;
    }

    const r = calcularPreco(dados);
    ultimoResultado = { nome, quantidade: dados.quantidade, precoUnidade: r.precoUnidade, precoLote: r.precoLote };

    // Mostra o resultado na tela
    document.getElementById("precoUnidade").textContent = formatarReal(r.precoUnidade);
    document.getElementById("custoTotal").textContent = formatarReal(r.custoTotal);

    // Barra e legenda: o id de cada parte é "valor-", "pct-" ou "barra-" + nome
    for (const [chave, pct] of Object.entries(r.porcentagens)) {
      document.getElementById("valor-" + chave).textContent = formatarReal(r[chave]);
      document.getElementById("pct-" + chave).textContent = formatarPorcentagem(pct);
      document.getElementById("barra-" + chave).style.width = pct + "%";
    }
    document.getElementById("precoLote").textContent = formatarReal(r.precoLote);

    document.getElementById("resultadoVazio").hidden = true;
    document.getElementById("resultadoCaixa").hidden = false;
  });

  // Volta o painel de resultado ao estado inicial
  function esconderResultado() {
    ultimoResultado = null;
    document.getElementById("resultadoVazio").hidden = false;
    document.getElementById("resultadoCaixa").hidden = true;
  }

  // Se algum campo mudar, o resultado antigo não vale mais
  formCalculo.addEventListener("input", esconderResultado);

  // Botão "Limpar": esconde o resultado e apaga os erros
  formCalculo.addEventListener("reset", () => {
    esconderResultado();
    formCalculo.querySelectorAll("input").forEach((c) => mostrarErro(c.id, ""));
  });

  /* ---------- 5. PRODUTOS SALVOS ---------- */
  const CHAVE = "precoJustoProdutos";
  const corpoTabela = document.getElementById("corpoTabela");
  const tabela = document.getElementById("tabelaProdutos");
  const listaVazia = document.getElementById("listaVazia");
  const botaoApagarTudo = document.getElementById("botaoApagarTudo");

  // Lê a lista guardada no navegador (try/catch: se o navegador bloquear, a página continua funcionando)
  function carregarProdutos() {
    try {
      const lista = JSON.parse(localStorage.getItem(CHAVE));
      return Array.isArray(lista) ? lista : [];
    } catch (erro) {
      return [];
    }
  }

  function guardarProdutos(lista) {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(lista));
    } catch (erro) {
      /* sem armazenamento disponível: a lista vale só enquanto a página estiver aberta */
    }
  }

  let produtos = carregarProdutos();

  // Desenha a tabela a partir da lista
  function desenharTabela() {
    corpoTabela.innerHTML = "";

    produtos.forEach((produto, posicao) => {
      const linha = document.createElement("tr");

      // textContent (e não innerHTML) evita que texto digitado vire código na página
      const colunas = [
        produto.nome,
        String(produto.quantidade),
        formatarReal(produto.precoUnidade),
        formatarReal(produto.precoLote),
      ];
      colunas.forEach((texto) => {
        const celula = document.createElement("td");
        celula.textContent = texto;
        linha.appendChild(celula);
      });

      const celulaAcao = document.createElement("td");
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "botao-remover";
      botao.textContent = "Remover";
      botao.setAttribute("aria-label", "Remover " + produto.nome);
      botao.dataset.posicao = posicao;
      celulaAcao.appendChild(botao);
      linha.appendChild(celulaAcao);

      corpoTabela.appendChild(linha);
    });

    const temItens = produtos.length > 0;
    tabela.hidden = !temItens;
    botaoApagarTudo.hidden = !temItens;
    listaVazia.hidden = temItens;
  }

  document.getElementById("botaoSalvar").addEventListener("click", () => {
    // Não salva se não há cálculo ou se este cálculo já está na lista
    if (!ultimoResultado || produtos.includes(ultimoResultado)) return;
    produtos.push(ultimoResultado);
    guardarProdutos(produtos);
    desenharTabela();
    document.getElementById("historico").scrollIntoView();
  });

  // Um único "ouvinte" na tabela cuida de todos os botões Remover
  corpoTabela.addEventListener("click", (evento) => {
    const botao = evento.target.closest(".botao-remover");
    if (!botao) return;
    produtos.splice(Number(botao.dataset.posicao), 1);
    guardarProdutos(produtos);
    desenharTabela();
  });

  botaoApagarTudo.addEventListener("click", () => {
    if (confirm("Apagar todos os produtos salvos?")) {
      produtos = [];
      guardarProdutos(produtos);
      desenharTabela();
    }
  });

  desenharTabela();

  /* ---------- 6. FORMULÁRIO DE CONTATO ---------- */
  const formContato = document.getElementById("formContato");
  const contatoOk = document.getElementById("contatoOk");
  const padraoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // texto@texto.texto

  formContato.addEventListener("submit", (evento) => {
    evento.preventDefault();
    contatoOk.hidden = true;

    const nome = document.getElementById("nome").value.trim();
    const email = document.getElementById("email").value.trim();
    const mensagem = document.getElementById("mensagem").value.trim();
    let ok = true;

    if (nome.length < 3) { mostrarErro("nome", "Digite seu nome completo."); ok = false; }
    else mostrarErro("nome", "");

    if (!padraoEmail.test(email)) { mostrarErro("email", "Digite um e-mail válido, como nome@email.com."); ok = false; }
    else mostrarErro("email", "");

    if (mensagem.length < 10) { mostrarErro("mensagem", "Escreva pelo menos 10 letras."); ok = false; }
    else mostrarErro("mensagem", "");

    if (!ok) {
      formContato.querySelector(".invalido")?.focus();
      return;
    }

    // Projeto de estudo: não há servidor, então só confirmamos na tela
    contatoOk.textContent = "Obrigada, " + nome.split(" ")[0] + "! Formulário validado (projeto de estudo: a mensagem não é enviada).";
    contatoOk.hidden = false;
    formContato.reset();
  });
}
