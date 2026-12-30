# Preço Justo Amazônia

Calculadora que ajuda produtores da Amazônia a definir quanto cobrar. Soma materiais, embalagem, transporte e horas de trabalho, acrescenta lucro e uma parte para a floresta e a comunidade, e mostra para onde vai o preço.

Muitos produtores vendem barato demais porque não somam todos os custos.

**[Abrir o site](https://lucasrteixeira-dev.github.io/pre-o-justo-amazonia/)**

![Tela inicial do Preço Justo Amazônia](docs/tela.png)

<img src="docs/celular.png" alt="Resultado da calculadora no celular" width="320">

## Exemplo de cálculo

R$ 30,00 de materiais e outros custos + R$ 20,00 de trabalho + 20% de lucro = R$ 60,00. Mais 5% para a floresta = R$ 63,00 o lote, ou R$ 6,30 por unidade em 10 unidades.

## Tecnologias

- HTML semântico e CSS responsivo (Flexbox e Grid)
- JavaScript puro: validação de formulários, cálculo e `localStorage`
- Publicação no GitHub Pages e testes no GitHub Actions

## Decisões e limitações

- Os campos de número são de texto: no campo numérico do navegador, `1.234,56` virava `1.23456` sem aviso.
- O formulário de contato não envia a mensagem (não há servidor).
- Os produtos salvos ficam só neste navegador.

## Rodar e testar

Abra o `index.html` no navegador. Para os testes (requer Node 18 ou superior):

```bash
node --test teste.js
```

Feito por Lucas Ramos Teixeira, em Belém do Pará.
