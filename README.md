# Currículo ATS

Interface Next.js do avaliador de currículos. Use Node.js 24 LTS.

1. Copie `.env.example` para `.env.local`.
2. Configure `BACKEND_URL` com a URL da API Fastify, `APP_ORIGIN` com a origem navegável deste site e `INTERNAL_API_TOKEN` com o mesmo segredo da API, quando configurado.
3. Execute `npm ci` e `npm run dev`.
4. Valide com `npm run lint` e `npm run build`. Para iniciar o build, use `npm start`.

`INTERNAL_API_TOKEN` é exclusivo do servidor. O frontend usa os endpoints locais de `/api` para consultar a API. Configure as URLs públicas de checkout e webhook no backend. Em produção, use HTTPS para os cookies de sessão.

## Publicar como portfólio gratuito

1. Importe este repositório pessoal no [Vercel](https://vercel.com/new) e escolha o plano **Hobby**. Em **Settings → Environments → Production → Branch Tracking**, selecione a branch `main` e obtenha o endereço `.vercel.app` do projeto.
2. Use esse endereço como `FRONTEND_URL` ao publicar a API pelo blueprint do backend. Configure o PostgreSQL no **Neon Free**.
3. Na Vercel, mantenha **Fluid Compute** habilitado e configure as variáveis de **Production** listadas abaixo. Faça uma nova implantação após preenchê-las.
4. Abra a URL `.vercel.app` em janela anônima. Clique em **Usar currículo fictício**, **Analisar currículo**, **Testar checkout** e **Confirmar simulação**. Confira a liberação das seções adicionais no mesmo navegador.

| Variável em Production | Valor |
| --- | --- |
| `PORTFOLIO_DEMO` | `true`, igual à opção no backend. |
| `BACKEND_URL` | URL HTTPS do serviço Render, sem caminho adicional. |
| `APP_ORIGIN` | URL HTTPS principal do projeto Vercel, sem caminho adicional. |
| `INTERNAL_API_TOKEN` | Mesmo segredo configurado no backend. Mantenha sem prefixo `NEXT_PUBLIC_`. |

O PDF da demonstração é pequeno e passa pelo limite de payload da Vercel. A primeira análise depois de um período ocioso pode esperar a API do Render iniciar. O link para currículo e LinkedIn é a URL pública da Vercel.

[Vercel Hobby](https://vercel.com/docs/plans/hobby) · [Fluid Compute](https://vercel.com/docs/fluid-compute) · [Limites das funções](https://vercel.com/docs/functions/limitations).
