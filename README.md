# Big Chat Brasil - Desafio Frontend BCB

Aplicacao Angular desenvolvida para o desafio frontend da plataforma BCB. O projeto entrega uma interface de chat interativa com identificacao de cliente, lista de conversas, envio de mensagens, saldo disponivel e simulacoes de API em memoria.

Esta implementacao foi auxiliada pelo Codex, agente de desenvolvimento baseado em GPT-5.

## Funcionalidades

- Tela de identificacao por CPF/CNPJ com selecao de tipo PF/PJ.
- Persistencia simples do cliente identificado em `localStorage`.
- Lista de conversas recentes com busca por contato ou ultima mensagem.
- Indicadores de status do contato, mensagens nao lidas e ultima interacao.
- Interface de chat com historico em bolhas.
- Envio de novas mensagens com feedback visual.
- Mensagens normais e urgentes.
- Status de mensagem: na fila, enviada, entregue, lida e erro.
- Saldo disponivel e debito simulado por mensagem enviada.
- Historico de consumo e recargas.
- Notificacoes simuladas para novas mensagens.
- Indicador de digitacao.
- Atualizacao automatica simulando tempo real.
- Opcoes basicas de formatacao de texto.
- Layout responsivo para desktop e mobile.

## Stack

- Angular 21
- TypeScript
- Angular Signals
- CSS responsivo
- Karma/Jasmine para testes unitarios

## Estrutura Principal

```text
docs/
  images/                 # Imagens usadas no README e documentacao
src/
  app/
    app.ts                # Componente principal e fluxo da tela
    app.html              # Template da aplicacao
    app.css               # Estilos responsivos da interface
    app.config.ts         # Configuracao Angular e locale pt-BR
    app.spec.ts           # Testes unitarios principais
    chat-data.service.ts  # Estado, mocks e simulacoes de API
    models.ts             # Interfaces Client, Conversation, Message e Transaction
  main.ts
  styles.css
```

## Imagens da Documentacao

Adicione imagens do README na pasta:

```text
docs/images/
```

Exemplo de uso no Markdown:

```md
![Tela de login](docs/images/login.png)
![Lista de conversas](docs/images/chat.png)
```

## Como Executar

Instale as dependencias:

```bash
npm install
```

Inicie o servidor de desenvolvimento:

```bash
npm start
```

Acesse:

```text
http://localhost:4200
```

## Como Testar

Executar build de producao:

```bash
npm run build
```

Executar testes unitarios em modo headless:

```bash
npm test -- --watch=false --browsers=ChromeHeadless
```

## Observacoes de Implementacao

O projeto usa dados mockados em `ChatDataService`, sem dependencia de backend real. As respostas, notificacoes, mudancas de status, indicador de digitacao e consumo de saldo sao simulados com estado local e temporizadores.

Para manter a solucao direta e adequada ao escopo do exercicio, o gerenciamento de estado foi feito com Angular Signals em vez de bibliotecas externas. Isso reduz complexidade e preserva um fluxo de dados claro para a interface.
