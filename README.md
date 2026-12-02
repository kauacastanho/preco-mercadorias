# Placas de Preço

Programa simples para criar e imprimir placas de preço para as gôndolas do bazar.

## Arquivos

| Arquivo      | O que é                              |
|--------------|--------------------------------------|
| `index.html` | A página (abra este)                 |
| `style.css`  | O visual da tela e das placas        |
| `script.js`  | O funcionamento do programa          |

Os três arquivos precisam ficar juntos na mesma pasta.

## Como abrir

Dê dois cliques em `index.html`. Ele abre no navegador (Chrome, Edge, Firefox).
Não precisa instalar nada.

## Como usar

1. Escolha quantas **placas por folha** quer (1, 2, 3, 4, 6, 8, 10, 12, 16 ou 24).
   Menos placas por folha = placas maiores.
2. Digite o **nome do produto** e aperte **Enter**.
3. Digite o **preço** (`16,99`, `16.99` ou `16`) e aperte **Enter**.
4. Repita até completar a folha. O aviso fica verde quando a folha está completa.
5. Clique em **Imprimir**.

### Mais opções (opcional)

Abra **"Mais opções"** no formulário para:

- **Preço antigo ("De / Por")**: mostra o preço antigo riscado acima do novo.
- **Etiqueta de destaque**: faixa no topo da placa (PROMOÇÃO, OFERTA, NOVIDADE etc., ou um texto seu).
- **Unidade**: cada, /kg, /100g, /m, /par, /pct, ou outra.
- **Cor da borda**: a cor escolhida continua marcada para as próximas placas.
  O botão **Aplicar a todas** pinta todas as placas de uma vez.

### Editar, duplicar e excluir

- **Editar**: clique na placa (na folha ou na lista), altere e clique em **Salvar alteração**. `Esc` cancela.
- **⧉ Duplicar**: cria uma cópia da placa.
- **✕ Excluir**: remove a placa.
- **Nova folha (apagar tudo)**: limpa todas as placas.

Com mais placas do que cabem em uma folha, o programa cria as folhas seguintes
sozinho, e todas são impressas juntas.

## Configuração da impressão

Na janela de impressão do navegador, use:

| Opção        | Valor   |
|--------------|---------|
| Papel        | A4      |
| Escala       | 100%    |
| Margens      | Nenhuma |

A folha já tem uma margem de segurança de 5 mm para a impressora não cortar as bordas.
Se as cores não aparecerem, ative **"Gráficos de fundo"** nas opções da impressão.

## Bom saber

- **As placas ficam salvas no navegador.** Fechou e abriu de novo, elas continuam lá.
  Mas ficam só naquele computador e naquele navegador. Limpar o histórico ou os
  dados de navegação apaga as placas.
- **Fonte:** a fonte das placas (Anton) é baixada da internet. Sem conexão, o
  programa usa a fonte Impact, que é parecida.
- **Textos longos:** nomes longos diminuem de tamanho sozinhos para caber na placa.
  Nas placas grandes, o nome pode ocupar até 2 linhas.
