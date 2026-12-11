# Currículo ATS · Frontend

Interface de um avaliador de currículos para sistemas ATS (*Applicant Tracking Systems*). O usuário recebe uma nota estimada, recomendações por seção e pode experimentar o desbloqueio do relatório completo.

**[Abrir a demonstração](https://curriculo-ats-nextjs.vercel.app/)** · [Repositório da API](https://github.com/Kaue-Dev/curriculo-ats-rest-api)

[![Página inicial do Currículo ATS com a opção de usar o currículo fictício](docs/screenshots/inicio.jpg)](https://curriculo-ats-nextjs.vercel.app/)

## Experimente o fluxo

1. Abra a demo e clique em **Usar currículo fictício**.
2. Clique em **Analisar currículo**. O Gemini gera a prévia e a página rola até o relatório, com a nota, as primeiras dicas e as seções bloqueadas.
3. Clique em um **cadeado** ou em **Testar checkout**. Escolha **Confirmar simulação** para voltar ao relatório.
4. Acompanhe a geração das dicas adicionais e abra as seções liberadas. A simulação adiciona três créditos e o desbloqueio usa um.

A demo aceita o PDF de exemplo e o checkout não cobra nem solicita dados de pagamento. A nota estima a clareza do texto para leitura por ATS.

## Telas

### Prévia da análise

As sugestões iniciais ficam disponíveis de imediato. Os cartões desfocados indicam onde haverá conteúdo adicional e acionam o fluxo de desbloqueio.

![Prévia com nota estimada, recomendações iniciais e cartões bloqueados](docs/screenshots/previa.jpg)

### Checkout simulado

A confirmação acontece em uma página da demo, sem formulário de cartão ou cobrança.

![Checkout de demonstração com o botão Confirmar simulação](docs/screenshots/checkout.jpg)

### Relatório completo

Após a confirmação, um indicador acompanha a geração. Quando termina, as seções liberadas podem ser abertas para ler as dicas.

![Relatório completo com as notas por seção e as dicas de Formação abertas](docs/screenshots/relatorio.jpg)

## Como o frontend funciona

O projeto usa **Next.js App Router**, **React**, **TypeScript** e **Tailwind CSS**. A interface é responsiva e inclui navegação por teclado, estados de carregamento e avisos acessíveis para as etapas do fluxo.

O navegador chama as rotas `/api` do Next.js. No servidor, essas rotas encaminham a sessão e o pedido à API Fastify. O token de integração fica no servidor Next.js. As dicas premium só são geradas e enviadas após a API autorizar o uso de um crédito.

| Caminho | Responsabilidade |
| --- | --- |
| [`app/page.tsx`](app/page.tsx) | Página pública e seleção do modo de portfólio. |
| [`components/custom/`](components/custom/) | Envio do PDF, estados da análise, relatório e checkout de demonstração. |
| [`app/api/`](app/api/) | Rotas que conectam o navegador ao backend. |
| [`lib/backend-proxy.ts`](lib/backend-proxy.ts) | Encaminhamento para a API, sessão e validação de origem. |
| [`app/checkout-demo/`](app/checkout-demo/) | Página de confirmação do pagamento simulado. |

## Rodar localmente

Use **Node.js 24**, npm e uma instância da [API Fastify](https://github.com/Kaue-Dev/curriculo-ats-rest-api) em execução. Por padrão, a API usa a porta `3001` e o frontend usa a porta `3000`.

```bash
cp .env.example .env.local
# Edite .env.local com os valores da tabela antes de continuar.
npm ci
npm run dev
```

Abra [localhost:3000](http://localhost:3000/). Para reproduzir a demo, use `PORTFOLIO_DEMO=true` nos dois projetos e configure o mesmo `INTERNAL_API_TOKEN` em ambos.

| Variável | Uso | Exemplo local |
| --- | --- | --- |
| `BACKEND_URL` | Endereço base da API, sem caminho adicional. | `http://127.0.0.1:3001` |
| `APP_ORIGIN` | Origem pela qual o navegador acessa a interface. | `http://localhost:3000` |
| `PORTFOLIO_DEMO` | Ativa o PDF fictício e a tela de checkout simulado. | `true` |
| `INTERNAL_API_TOKEN` | Segredo compartilhado com a API. Configure como variável do servidor, sem o prefixo `NEXT_PUBLIC_`. | Gere com `openssl rand -hex 32` no backend e copie o valor. |

### Verificações

```bash
npm run lint
npm run build
```

Use `npm start` para rodar a versão compilada.

## Publicação

A demo usa **Vercel** para a interface, **Railway** para a API e **Neon** para o PostgreSQL.

1. Importe o frontend na Vercel e use a branch `main` em **Production**.
2. Defina `BACKEND_URL` com a URL HTTPS do Railway. Use a URL pública da Vercel em `APP_ORIGIN` e em `FRONTEND_URL` no backend.
3. Na Vercel, defina `PORTFOLIO_DEMO=true` e salve `INTERNAL_API_TOKEN` como **Secret** em **Production**, com o mesmo valor usado no Railway.
4. Faça o redeploy para aplicar as variáveis. Abra a URL pública em uma janela sem sessão e percorra o fluxo descrito acima.

[Variáveis de ambiente e redeploy na Vercel](https://vercel.com/docs/environment-variables/managing-environment-variables)
