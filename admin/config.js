// ============================================================
//  CONFIGURAÇÃO DO PAINEL (Decap CMS)
//  >>> Troque a linha abaixo pelo seu usuário do GitHub e o nome do repositório <<<
//      Exemplo: "sonnoraaudiovisual/sonnora-site"
// ============================================================
var REPOSITORIO = "sonnoraaudiovisual/sonnoraaudiovisual-site";
var BRANCH = "main";

var imagem = function (label, name, required) {
  return { label: label, name: name, widget: "image", required: !!required, choose_url: false };
};

CMS.init({
  config: {
    load_config_file: false,
    locale: "pt",
    backend: {
      name: "github",
      repo: REPOSITORIO,
      branch: BRANCH,
      base_url: window.location.origin, // login pela função /api/auth deste próprio site
      auth_endpoint: "api/auth",
      commit_messages: {
        create: "Painel: cria {{collection}} “{{slug}}”",
        update: "Painel: atualiza {{collection}} “{{slug}}”",
        delete: "Painel: remove {{collection}} “{{slug}}”",
        uploadMedia: "Painel: envia imagem “{{path}}”",
        deleteMedia: "Painel: remove imagem “{{path}}”"
      }
    },
    site_url: window.location.origin,
    display_url: window.location.origin,
    logo_url: "/img/logo.webp",
    media_folder: "static/img/uploads",
    public_folder: "/img/uploads",
    collections: [
      {
        name: "portfolio",
        label: "Portfólio",
        label_singular: "Trabalho",
        description: "Eventos e trabalhos realizados. Cada item vira uma página no site.",
        folder: "content/portfolio",
        format: "json",
        extension: "json",
        create: true,
        delete: true,
        slug: "{{slug}}",
        identifier_field: "titulo",
        summary: "{{titulo}} — {{subtitulo}}",
        sortable_fields: ["ordem", "titulo"],
        fields: [
          { label: "Título do evento", name: "titulo", widget: "string" },
          { label: "Subtítulo (ex.: tipo do evento)", name: "subtitulo", widget: "string", required: false },
          { label: "Local", name: "local", widget: "string", required: false },
          { label: "Categoria", name: "categoria", widget: "select", options: ["Poker", "Espetáculos", "Games", "Feiras e competições", "Corporativo", "Governo e institucional", "Shows", "Outros"], default: "Outros" },
          { label: "Descrição", name: "descricao", widget: "text" },
          imagem("Foto de capa", "capa", true),
          { label: "Galeria de fotos", name: "galeria", widget: "list", required: false, collapsed: true, summary: "{{fields.imagem}}", field: imagem("Foto", "imagem", true) },
          { label: "Link do vídeo (YouTube ou Vimeo)", name: "video", widget: "string", required: false, hint: "Cole o link do vídeo. Não envie arquivos de vídeo para o site." },
          { label: "Ordem de exibição (menor aparece primeiro)", name: "ordem", widget: "number", value_type: "int", default: 50 },
          { label: "Destacar na página inicial", name: "destaque", widget: "boolean", default: false }
        ]
      },
      {
        name: "produtos",
        label: "Produtos para locação",
        label_singular: "Produto",
        folder: "content/produtos",
        format: "json",
        extension: "json",
        create: true,
        delete: true,
        slug: "{{slug}}",
        identifier_field: "nome",
        summary: "{{nome}} ({{categoria}})",
        sortable_fields: ["ordem", "nome", "categoria"],
        fields: [
          { label: "Nome do produto", name: "nome", widget: "string" },
          { label: "Categoria", name: "categoria", widget: "string", hint: "Ex.: Vídeo, Áudio, Iluminação, Conectividade, Estrutura" },
          imagem("Foto principal", "imagem", false),
          { label: "Mais fotos", name: "galeria", widget: "list", required: false, collapsed: true, field: imagem("Foto", "imagem", true) },
          { label: "Descrição", name: "descricao", widget: "text" },
          { label: "Ordem de exibição (menor aparece primeiro)", name: "ordem", widget: "number", value_type: "int", default: 50 },
          { label: "Mostrar na página inicial", name: "destaque", widget: "boolean", default: true }
        ]
      },
      {
        name: "servicos",
        label: "Serviços",
        label_singular: "Serviço",
        folder: "content/servicos",
        format: "json",
        extension: "json",
        create: true,
        delete: true,
        slug: "{{slug}}",
        identifier_field: "nome",
        summary: "{{icone}} {{nome}}",
        sortable_fields: ["ordem", "nome"],
        fields: [
          { label: "Nome do serviço", name: "nome", widget: "string" },
          { label: "Ícone (emoji)", name: "icone", widget: "string", required: false, hint: "Ex.: 🔊 💡 🎛️ 📶 — usado quando não houver foto" },
          imagem("Foto (opcional)", "imagem", false),
          { label: "Descrição", name: "descricao", widget: "text" },
          { label: "Ordem de exibição (menor aparece primeiro)", name: "ordem", widget: "number", value_type: "int", default: 50 }
        ]
      },
      {
        name: "config",
        label: "Textos e contatos do site",
        delete: false,
        files: [
          {
            name: "site",
            label: "Informações gerais",
            file: "content/site.json",
            fields: [
              { label: "Endereço do site", name: "url_site", widget: "string", hint: "Ex.: https://sonnoraaudiovisual.com.br" },
              { label: "Nome da empresa", name: "nome", widget: "string" },
              { label: "Frase de destaque (slogan)", name: "slogan", widget: "string" },
              { label: "Título principal da página inicial", name: "hero_titulo", widget: "string" },
              { label: "Texto da página inicial", name: "hero_texto", widget: "text" },
              imagem("Imagem de fundo da página inicial", "hero_imagem", true),
              { label: "Quem somos", name: "sobre", widget: "text" },
              { label: "Missão", name: "missao", widget: "text" },
              { label: "Valores", name: "valores", widget: "list", field: { label: "Valor", name: "valor", widget: "string" } },
              { label: "Por que a gente?", name: "porque", widget: "text" },
              { label: "WhatsApp comercial (só números, com 55 e DDD)", name: "whatsapp", widget: "string", hint: "Ex.: 5511995012449" },
              { label: "Telefone como aparece no site", name: "telefone_exibicao", widget: "string" },
              { label: "Mensagem padrão do WhatsApp", name: "whatsapp_mensagem", widget: "string" },
              { label: "E-mail", name: "email", widget: "string" },
              { label: "Instagram (link)", name: "instagram", widget: "string", required: false },
              { label: "Cidade", name: "cidade", widget: "string" },
              { label: "Estado (sigla)", name: "estado", widget: "string" },
              { label: "Área atendida", name: "area_atendida", widget: "string" },
              { label: "Horário de atendimento", name: "horario", widget: "text" },
              { label: "Formspree – endereço do formulário (opcional)", name: "formspree_url", widget: "string", required: false, hint: "Ex.: https://formspree.io/f/xxxxxx. Vazio = o formulário envia o pedido pelo WhatsApp." },
              { label: "Google Analytics 4 – ID (opcional)", name: "ga4_id", widget: "string", required: false, hint: "Ex.: G-XXXXXXXXXX" },
              { label: "Google Ads – ID (opcional)", name: "google_ads_id", widget: "string", required: false, hint: "Ex.: AW-123456789" },
              { label: "Google Ads – rótulo de conversão do WhatsApp (opcional)", name: "google_ads_conversao_whatsapp", widget: "string", required: false },
              { label: "Google Ads – rótulo de conversão do formulário (opcional)", name: "google_ads_conversao_formulario", widget: "string", required: false }
            ]
          }
        ]
      }
    ]
  }
});
