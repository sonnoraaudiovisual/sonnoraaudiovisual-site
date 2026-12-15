# Site Sonnora Audiovisual — como publicar

Site com painel administrativo. Visitantes veem o site sem login; a equipe entra em **/admin** com a conta do GitHub para cadastrar e editar **produtos**, **serviços**, **portfólio** e **textos/contatos**. Cada alteração salva no painel atualiza o site sozinha em 1 a 2 minutos.

## Estrutura

| Pasta/arquivo | O que é |
|---|---|
| `content/` | Conteúdo do site (editado pelo painel) |
| `static/` | Imagens, CSS e JavaScript |
| `admin/` | Painel de edição (Decap CMS) |
| `functions/api/` | Login do painel com GitHub (roda no Cloudflare) |
| `build.js` | Gera o site final na pasta `dist` |

## Passo 1 — Subir o código no GitHub

1. Crie a conta em github.com.
2. Clique em **New repository**, dê o nome **sonnoraaudiovisual-site** e deixe como **Private**. Crie.
3. Clique em **uploading an existing file**, arraste todo o conteúdo desta pasta (não a pasta em si) e clique em **Commit changes**.
   - Pelo celular é difícil enviar pastas: prefira um computador nesta etapa.
4. O painel já está configurado para o repositório `sonnoraaudiovisual/sonnoraaudiovisual-site` (arquivo `admin/config.js`).

## Passo 2 — Publicar no Cloudflare Pages

1. No painel da Cloudflare: **Workers & Pages → Create → Pages → Connect to Git**.
2. Autorize o GitHub e escolha o repositório **sonnoraaudiovisual-site**.
3. Configuração do build:
   - Framework preset: **None**
   - Build command: `node build.js`
   - Build output directory: `dist`
4. Clique em **Save and Deploy**. O site fica no ar em um endereço como `sonnoraaudiovisual-site.pages.dev`.

## Passo 3 — Ativar o login do painel

1. No GitHub: foto do perfil → **Settings → Developer settings → OAuth Apps → New OAuth App**.
   - Application name: `Painel Sonnora`
   - Homepage URL: `https://sonnoraaudiovisual-site.pages.dev` (o endereço do passo 2)
   - Authorization callback URL: `https://sonnoraaudiovisual-site.pages.dev/api/callback`
2. Clique em **Register application**, copie o **Client ID** e gere um **Client secret** (copie na hora).
3. No Cloudflare: projeto **sonnoraaudiovisual-site → Settings → Variables and Secrets**, adicione:
   - `GITHUB_CLIENT_ID` = Client ID
   - `GITHUB_CLIENT_SECRET` = Client secret (tipo **Secret**)
4. Em **Deployments**, clique em **Retry deployment** no último deploy.
5. Acesse `https://sonnoraaudiovisual-site.pages.dev/admin` e entre com o GitHub.

## Passo 4 — Usuários da equipe

- **Adicionar:** no repositório, **Settings → Collaborators → Add people**, informe o usuário do GitHub da pessoa. Depois de aceitar o convite, ela entra em `/admin`.
- **Remover:** mesma tela, **Remove**.

## Passo 5 — Ligar o domínio sonnoraaudiovisual.com.br

> Atenção: isso substitui o site antigo (Joomla na HostGator). Faça quando o novo estiver aprovado.

1. No projeto do Cloudflare Pages: **Custom domains → Set up a custom domain** → `sonnoraaudiovisual.com.br`, e depois `www.sonnoraaudiovisual.com.br`.
2. A Cloudflare troca os registros DNS do site sozinha. Os registros de **e-mail (MX, mail)** não mudam, então o e-mail continua funcionando na HostGator.
3. No GitHub (OAuth App), troque a Homepage e a callback para `https://sonnoraaudiovisual.com.br` e `https://sonnoraaudiovisual.com.br/api/callback`.

## Opcionais (pelo painel, em "Textos e contatos do site")

- **Formspree:** crie um formulário grátis em formspree.io e cole o endereço. Assim, os pedidos chegam por e-mail. Sem isso, o formulário envia o pedido pelo WhatsApp.
- **Google Analytics 4 / Google Ads:** cole os IDs. Cliques no WhatsApp e envios do formulário já são medidos como eventos e conversões.
- **Google Search Console:** cadastre o domínio e envie `https://sonnoraaudiovisual.com.br/sitemap.xml`.

## Dicas para fotos

Envie fotos na horizontal, com até 2 MB (ou 1600 px de largura), para o site continuar rápido. Vídeos: publique no YouTube/Vimeo e cole o link no trabalho do portfólio.
