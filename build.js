// Gera o site estático (pasta dist) a partir do conteúdo editado no painel (/admin).
// Sem dependências: o Cloudflare Pages roda "node build.js" a cada alteração.
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const OUT = path.join(ROOT, 'dist');

const readJSON = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const readDir = (dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => ({ slug: f.replace(/\.json$/, ''), ...readJSON(path.join(dir, f)) }))
    : [];
const byOrder = (a, b) => (Number(a.ordem) || 999) - (Number(b.ordem) || 999) || String(a.slug).localeCompare(String(b.slug));

const site = readJSON(path.join(ROOT, 'content/site.json'));
const portfolio = readDir(path.join(ROOT, 'content/portfolio')).sort(byOrder);
const produtos = readDir(path.join(ROOT, 'content/produtos')).sort(byOrder);
const servicos = readDir(path.join(ROOT, 'content/servicos')).sort(byOrder);

const SITE_URL = (site.url_site || 'https://sonnoraaudiovisual.com.br').replace(/\/$/, '');
const YEAR = new Date().getFullYear();

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const paras = (s = '') => String(s).split(/\n\s*\n/).filter(Boolean).map((p) => `<p>${esc(p.trim()).replace(/\n/g, '<br>')}</p>`).join('');
const slugify = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const waLink = (msg) => `https://wa.me/${String(site.whatsapp || '').replace(/\D/g, '')}?text=${encodeURIComponent(msg || site.whatsapp_mensagem || '')}`;

// Caminhos relativos: o site funciona em qualquer endereço (pages.dev, domínio próprio ou pré-visualização).
function makeU(depth) {
  const prefix = depth === 0 ? './' : '../'.repeat(depth);
  return (p = '') => {
    if (!p) return '';
    if (/^https?:\/\//.test(p)) return p;
    return prefix + String(p).replace(/^\//, '');
  };
}

function youtubeEmbed(url) {
  if (!url) return '';
  let m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/);
  if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}`;
  m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (m) return `https://player.vimeo.com/video/${m[1]}`;
  return '';
}

const localBusiness = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': SITE_URL + '/#empresa',
  name: site.nome,
  description: site.hero_texto,
  url: SITE_URL + '/',
  logo: SITE_URL + '/img/logo.webp',
  image: SITE_URL + '/img/og-image.jpg',
  telephone: '+' + String(site.whatsapp).replace(/\D/g, ''),
  email: site.email,
  address: { '@type': 'PostalAddress', addressLocality: site.cidade, addressRegion: site.estado, addressCountry: 'BR' },
  areaServed: {
    '@type': 'GeoCircle',
    geoMidpoint: { '@type': 'GeoCoordinates', latitude: -23.5505, longitude: -46.6333 },
    geoRadius: '500000',
  },
  openingHoursSpecification: [{
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '00:00', closes: '23:59',
  }],
  sameAs: [site.instagram].filter(Boolean),
  knowsAbout: ['Locação de painel de LED', 'Aluguel de TV para eventos', 'Sonorização para eventos', 'Iluminação para eventos', 'Internet 5G para eventos'],
};

function tracking() {
  const ids = [site.ga4_id, site.google_ads_id].filter(Boolean);
  if (!ids.length) return '';
  return `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(ids[0])}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());${ids.map((id) => `gtag('config','${esc(id)}');`).join('')}</script>`;
}

const NAV = [
  ['', 'Início'],
  ['portfolio/', 'Portfólio'],
  ['locacao/', 'Locação'],
  ['servicos/', 'Serviços'],
  ['sobre/', 'Sobre'],
  ['contato/', 'Contato'],
];

function layout({ depth, pathName, title, description, body, image, jsonld = [] }) {
  const u = makeU(depth);
  const canonical = SITE_URL + '/' + pathName;
  const ogImage = image ? SITE_URL + image : SITE_URL + '/img/og-image.jpg';
  const cfg = {
    whatsapp: String(site.whatsapp || '').replace(/\D/g, ''),
    formspree: site.formspree_url || '',
    adsId: site.google_ads_id || '',
    convWa: site.google_ads_conversao_whatsapp || '',
    convForm: site.google_ads_conversao_formulario || '',
  };
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="index, follow">
<meta name="theme-color" content="#000000">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${esc(site.nome)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImage}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="${u('/favicon.png')}">
<link rel="apple-touch-icon" href="${u('/apple-touch-icon.png')}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;800;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${u('/css/style.css')}">
${[localBusiness, ...jsonld].map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
${tracking()}
</head>
<body>
<a class="skip" href="#conteudo">Pular para o conteúdo</a>
<header class="topo">
  <div class="wrap topo-in">
    <a class="marca" href="${u('/')}" aria-label="${esc(site.nome)} – página inicial">
      <img src="${u('/img/logo.webp')}" alt="Logo ${esc(site.nome)}" width="44" height="44">
      <span>SONNORA<small>AUDIOVISUAL</small></span>
    </a>
    <button class="menu-btn" aria-label="Abrir menu" aria-expanded="false" aria-controls="menu"><span></span><span></span><span></span></button>
    <nav id="menu" class="menu" aria-label="Menu principal">
      ${NAV.map(([p, l]) => `<a href="${u('/' + p) || './'}"${pathName === p ? ' aria-current="page"' : ''}>${l}</a>`).join('')}
      <a class="btn btn-sm" href="${waLink()}" data-wa target="_blank" rel="noopener">Orçamento</a>
    </nav>
  </div>
</header>
<main id="conteudo">
${body}
</main>
<footer class="rodape">
  <div class="wrap rodape-grid">
    <div>
      <img src="${u('/img/logo.webp')}" alt="${esc(site.nome)}" width="72" height="72" loading="lazy">
      <p>${esc(site.slogan)}</p>
    </div>
    <div>
      <h2>Contato</h2>
      <p><a href="${waLink()}" data-wa target="_blank" rel="noopener">WhatsApp ${esc(site.telefone_exibicao)}</a></p>
      <p><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></p>
      ${site.instagram ? `<p><a href="${esc(site.instagram)}" target="_blank" rel="noopener">Instagram</a></p>` : ''}
    </div>
    <div>
      <h2>Atendimento</h2>
      <p>${esc(site.area_atendida)}</p>
      <p>${esc(site.horario)}</p>
    </div>
  </div>
  <div class="wrap copy">© ${YEAR} ${esc(site.nome)}. Todos os direitos reservados.</div>
</footer>
<a class="wa-float" href="${waLink()}" data-wa target="_blank" rel="noopener" aria-label="Falar no WhatsApp">
  <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="currentColor" d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.5.7 4.8 1.9 6.8L3 29l6.8-2.1c1.9 1 4 1.6 6.2 1.6 7 0 12.7-5.7 12.7-12.7S23 3 16 3zm0 23.2c-2 0-3.9-.6-5.5-1.6l-.4-.2-4 1.2 1.3-3.9-.3-.4a10.5 10.5 0 1 1 8.9 4.9zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1a8.6 8.6 0 0 1-4.3-3.7c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.7 5.9 5.2 2.2.9 3 1 4.1.8.7-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg>
</a>
<script>window.SONNORA=${JSON.stringify(cfg)};</script>
<script src="${u('/js/main.js')}" defer></script>
</body>
</html>`;
}

// ---------- blocos reutilizáveis ----------
const pageHead = (titulo, sub) => `<section class="page-head"><div class="wrap"><h1>${titulo}</h1>${sub ? `<p>${sub}</p>` : ''}<span class="bar" aria-hidden="true"></span></div></section>`;

const cardPortfolio = (u, p) => `<a class="card-port" href="${u('/portfolio/' + p.slug + '/')}">
  <div class="card-img"><img src="${u(p.capa)}" alt="${esc(p.titulo)} – ${esc(p.subtitulo)}" loading="lazy"></div>
  <div class="card-txt"><span class="tag">${esc(p.categoria || '')}</span><h3>${esc(p.titulo)}</h3><p>${esc(p.subtitulo || '')}</p></div>
</a>`;

const cardProduto = (u, p) => `<article class="card-prod" data-cat="${esc(slugify(p.categoria || 'outros'))}" id="${esc(p.slug)}">
  ${p.imagem ? `<div class="card-img"><img src="${u(p.imagem)}" alt="Locação de ${esc(p.nome)} para eventos" loading="lazy"></div>` : ''}
  <div class="card-txt">
    <span class="tag">${esc(p.categoria || '')}</span>
    <h3>${esc(p.nome)}</h3>
    ${paras(p.descricao)}
    ${(p.galeria || []).length ? `<div class="mini-gal">${p.galeria.map((g) => `<img src="${u(g.imagem)}" alt="${esc(p.nome)}" loading="lazy">`).join('')}</div>` : ''}
    <a class="btn" href="${waLink(`Olá! Vim pelo site e gostaria de consultar a disponibilidade de: ${p.nome}.`)}" data-wa target="_blank" rel="noopener">Consultar disponibilidade</a>
  </div>
</article>`;

const cardServico = (u, s) => `<article class="card-serv">
  ${s.imagem ? `<img class="serv-img" src="${u(s.imagem)}" alt="${esc(s.nome)}" loading="lazy">` : `<span class="serv-ico" aria-hidden="true">${esc(s.icone || '★')}</span>`}
  <h3>${esc(s.nome)}</h3>
  ${paras(s.descricao)}
  <a class="link-wa" href="${waLink(`Olá! Vim pelo site e gostaria de um orçamento de ${s.nome}.`)}" data-wa target="_blank" rel="noopener">Pedir orçamento →</a>
</article>`;

const ctaBlock = (u) => `<section class="cta"><div class="wrap cta-in">
  <div><h2>Vamos fazer seu evento acontecer?</h2><p>${esc(site.horario)}</p></div>
  <div class="cta-btns"><a class="btn btn-lg" href="${waLink()}" data-wa target="_blank" rel="noopener">Chamar no WhatsApp</a><a class="btn btn-ghost btn-lg" href="${u('/contato/')}">Enviar mensagem</a></div>
</div></section>`;

// ---------- páginas ----------
const pages = [];

// Início
pages.push({
  pathName: '',
  title: `${site.nome} | Locação de painel de LED, som, iluminação e internet 5G para eventos em SP`,
  description: `${site.nome}: locação e operação de painéis de LED, TVs, sonorização, iluminação e internet 5G para eventos corporativos, feiras e espetáculos em São Paulo e região (raio de 500 km).`,
  body: (u) => `
<section class="hero">
  <div class="hero-bg"><img src="${u(site.hero_imagem)}" alt="Estrutura audiovisual da ${esc(site.nome)} em evento" fetchpriority="high"></div>
  <div class="wrap hero-in">
    <p class="kicker">${esc(site.slogan)}</p>
    <h1>${esc(site.hero_titulo)}</h1>
    <p class="lead">${esc(site.hero_texto)}</p>
    <div class="hero-btns">
      <a class="btn btn-lg" href="${waLink()}" data-wa target="_blank" rel="noopener">Solicite um orçamento</a>
      <a class="btn btn-ghost btn-lg" href="${u('/portfolio/')}">Ver portfólio</a>
    </div>
    <ul class="hero-tags"><li>Painéis de LED</li><li>Sonorização</li><li>Iluminação</li><li>Internet 5G</li><li>Operação técnica</li></ul>
  </div>
  <span class="dots" aria-hidden="true"></span>
</section>

<section class="sec"><div class="wrap split">
  <div>
    <h2 class="h-big">Quem somos?</h2>
    ${paras(String(site.sobre).split(/\n\s*\n/)[0])}
    <a class="btn btn-ghost" href="${u('/sobre/')}">Conheça a Sonnora</a>
  </div>
  <div class="collage">
    <img src="${u('/img/sobre/operacao-1.webp')}" alt="Operação técnica audiovisual em evento" loading="lazy">
    <img src="${u('/img/sobre/painel-led.webp')}" alt="Painel de LED instalado em evento" loading="lazy">
    <span class="bar" aria-hidden="true"></span>
  </div>
</div></section>

<section class="sec sec-alt"><div class="wrap">
  <div class="sec-head"><h2 class="h-big">O que fazemos?</h2><a href="${u('/servicos/')}">Todos os serviços →</a></div>
  <div class="grid-serv">${servicos.map((s) => cardServico(u, s)).join('')}</div>
</div></section>

<section class="sec"><div class="wrap">
  <div class="sec-head"><h2 class="h-big">Equipamentos para locação</h2><a href="${u('/locacao/')}">Ver catálogo →</a></div>
  <div class="grid-prod">${produtos.filter((p) => p.destaque !== false).slice(0, 6).map((p) => cardProduto(u, p)).join('')}</div>
</div></section>

<section class="sec sec-alt"><div class="wrap">
  <div class="sec-head"><h2 class="h-big">Nossas entregas</h2><a href="${u('/portfolio/')}">Portfólio completo →</a></div>
  <p class="intro">Do teatro ao poker, a Sonnora esteve presente.</p>
  <div class="grid-port">${portfolio.filter((p) => p.destaque).slice(0, 6).map((p) => cardPortfolio(u, p)).join('')}</div>
</div></section>

<section class="sec"><div class="wrap split">
  <div class="collage">
    <img src="${u('/img/portfolio/startati-1.webp')}" alt="Iluminação cênica em evento" loading="lazy">
    <img src="${u('/img/sobre/operacao-3.webp')}" alt="Equipe técnica operando evento" loading="lazy">
    <span class="bar" aria-hidden="true"></span>
  </div>
  <div>
    <h2 class="h-big">Por que a gente?</h2>
    ${paras(site.porque)}
  </div>
</div></section>
${ctaBlock(u)}`,
});

// Portfólio
pages.push({
  pathName: 'portfolio/',
  title: `Portfólio de eventos | ${site.nome}`,
  description: `Conheça eventos atendidos pela ${site.nome}: ${portfolio.slice(0, 6).map((p) => p.titulo).join(', ')} e outros. Estrutura audiovisual completa com painéis de LED, som e iluminação.`,
  body: (u) => `${pageHead('Portfólio', 'Do teatro ao poker, a Sonnora esteve presente. Conheça algumas das nossas entregas.')}
<section class="sec"><div class="wrap">
  <div class="filtros" role="group" aria-label="Filtrar por categoria">
    <button class="ativo" data-filtro="todos">Todos</button>
    ${[...new Set(portfolio.map((p) => p.categoria).filter(Boolean))].map((c) => `<button data-filtro="${esc(slugify(c))}">${esc(c)}</button>`).join('')}
  </div>
  <div class="grid-port" data-filtravel>${portfolio.map((p) => cardPortfolio(u, p).replace('class="card-port"', `class="card-port" data-cat="${esc(slugify(p.categoria || ''))}"`)).join('')}</div>
</div></section>${ctaBlock(u)}`,
});

for (const p of portfolio) {
  const video = youtubeEmbed(p.video);
  pages.push({
    pathName: `portfolio/${p.slug}/`,
    image: p.capa,
    title: `${p.titulo}${p.subtitulo ? ' – ' + p.subtitulo : ''} | Portfólio ${site.nome}`,
    description: String(p.descricao || '').slice(0, 155),
    jsonld: [{
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: SITE_URL + '/' },
        { '@type': 'ListItem', position: 2, name: 'Portfólio', item: SITE_URL + '/portfolio/' },
        { '@type': 'ListItem', position: 3, name: p.titulo, item: `${SITE_URL}/portfolio/${p.slug}/` },
      ],
    }],
    body: (u) => `${pageHead(esc(p.titulo), esc([p.subtitulo, p.local].filter(Boolean).join(' · ')))}
<section class="sec"><div class="wrap">
  <nav class="breadcrumb" aria-label="Você está em"><a href="${u('/')}">Início</a> / <a href="${u('/portfolio/')}">Portfólio</a> / <span>${esc(p.titulo)}</span></nav>
  <div class="evento-txt">${paras(p.descricao)}</div>
  ${video ? `<div class="video"><iframe src="${video}" title="Vídeo – ${esc(p.titulo)}" loading="lazy" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>` : ''}
  <div class="galeria">${(p.galeria || []).map((g, i) => `<a href="${u(g.imagem)}" class="gal-item" data-lightbox><img src="${u(g.imagem)}" alt="${esc(p.titulo)} – foto ${i + 1}" loading="lazy"></a>`).join('')}</div>
  <p class="voltar"><a href="${u('/portfolio/')}">← Voltar ao portfólio</a></p>
</div></section>${ctaBlock(u)}`,
  });
}

// Locação
const cats = [...new Set(produtos.map((p) => p.categoria).filter(Boolean))];
pages.push({
  pathName: 'locacao/',
  title: `Locação de equipamentos audiovisuais em SP | Painel de LED, TVs, som e iluminação | ${site.nome}`,
  description: `Aluguel de painel de LED, TVs de 75", sonorização, iluminação e internet 5G para eventos em São Paulo e região. Consulte disponibilidade pelo WhatsApp.`,
  body: (u) => `${pageHead('Locação de equipamentos', 'Equipamentos audiovisuais com montagem, operação e suporte técnico. Consulte a disponibilidade pelo WhatsApp.')}
<section class="sec"><div class="wrap">
  ${cats.length > 1 ? `<div class="filtros" role="group" aria-label="Filtrar por categoria"><button class="ativo" data-filtro="todos">Todos</button>${cats.map((c) => `<button data-filtro="${esc(slugify(c))}">${esc(c)}</button>`).join('')}</div>` : ''}
  <div class="grid-prod" data-filtravel>${produtos.map((p) => cardProduto(u, p)).join('')}</div>
</div></section>${ctaBlock(u)}`,
});

// Serviços
pages.push({
  pathName: 'servicos/',
  title: `Serviços audiovisuais para eventos | Sonorização, iluminação, LED e 5G | ${site.nome}`,
  description: `Sonorização profissional, iluminação, painéis de LED, internet 5G e operação técnica especializada para eventos corporativos, feiras e convenções em São Paulo e região.`,
  body: (u) => `${pageHead('Serviços', 'Fornecimento de equipamentos e operação técnica para eventos de diversos portes.')}
<section class="sec"><div class="wrap"><div class="grid-serv">${servicos.map((s) => cardServico(u, s)).join('')}</div></div></section>${ctaBlock(u)}`,
});

// Sobre
pages.push({
  pathName: 'sobre/',
  title: `Sobre a ${site.nome} | Soluções audiovisuais para eventos`,
  description: String(site.sobre).slice(0, 155),
  body: (u) => `${pageHead('Quem somos', esc(site.slogan))}
<section class="sec"><div class="wrap split">
  <div>${paras(site.sobre)}</div>
  <div class="collage">
    <img src="${u('/img/sobre/entregas-1.webp')}" alt="Evento atendido pela Sonnora Audiovisual" loading="lazy">
    <img src="${u('/img/sobre/regie.webp')}" alt="Régie de vídeo em evento" loading="lazy">
    <span class="bar" aria-hidden="true"></span>
  </div>
</div></section>
<section class="sec sec-alt"><div class="wrap split">
  <div><h2 class="h-big">Nossa missão</h2>${paras(site.missao)}</div>
  <div><h2 class="h-big">Nossos valores</h2><ol class="valores">${(site.valores || []).map((v) => `<li>${esc(v)}</li>`).join('')}</ol></div>
</div></section>
<section class="sec"><div class="wrap">
  <h2 class="h-big">Por que a gente?</h2>${paras(site.porque)}
  <blockquote class="quote">Muito mais do que prestar um serviço, buscamos construir parcerias de confiança e nos tornar referência em excelência no mercado audiovisual.</blockquote>
</div></section>${ctaBlock(u)}`,
});

// Contato
pages.push({
  pathName: 'contato/',
  title: `Contato e orçamento | ${site.nome}`,
  description: `Peça um orçamento para o seu evento: WhatsApp ${site.telefone_exibicao}, e-mail ${site.email}. Atendemos ${site.area_atendida}.`,
  body: (u) => `${pageHead('Contato', 'Conte sobre o seu evento e receba um orçamento.')}
<section class="sec"><div class="wrap split">
  <form class="form" id="form-contato" novalidate>
    <label>Nome*<input name="nome" required autocomplete="name"></label>
    <label>Telefone / WhatsApp*<input name="telefone" type="tel" required autocomplete="tel"></label>
    <label>E-mail<input name="email" type="email" autocomplete="email"></label>
    <div class="form-2">
      <label>Tipo de evento<select name="tipo"><option value="">Selecione</option><option>Corporativo</option><option>Feira / Convenção</option><option>Show / Espetáculo</option><option>Torneio / Competição</option><option>Institucional / Governo</option><option>Outro</option></select></label>
      <label>Data do evento<input name="data" type="date"></label>
    </div>
    <label>Cidade do evento<input name="cidade"></label>
    <label>Mensagem*<textarea name="mensagem" rows="5" required placeholder="Quais equipamentos ou serviços você precisa?"></textarea></label>
    <button class="btn btn-lg" type="submit">Enviar pedido de orçamento</button>
    <p class="form-msg" role="status" aria-live="polite"></p>
  </form>
  <div class="contato-info">
    <a class="info-box" href="${waLink()}" data-wa target="_blank" rel="noopener"><strong>WhatsApp comercial</strong><span>${esc(site.telefone_exibicao)}</span></a>
    <a class="info-box" href="mailto:${esc(site.email)}"><strong>E-mail</strong><span>${esc(site.email)}</span></a>
    ${site.instagram ? `<a class="info-box" href="${esc(site.instagram)}" target="_blank" rel="noopener"><strong>Instagram</strong><span>@${esc(site.instagram.replace(/\/$/, '').split('/').pop())}</span></a>` : ''}
    <div class="info-box"><strong>Área de atendimento</strong><span>${esc(site.area_atendida)}</span></div>
    <div class="info-box"><strong>Horário</strong><span>${esc(site.horario)}</span></div>
  </div>
</div></section>`,
});

// ---------- gerar ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(path.join(ROOT, 'static'), OUT, { recursive: true });
fs.cpSync(path.join(ROOT, 'admin'), path.join(OUT, 'admin'), { recursive: true });

for (const pg of pages) {
  const depth = pg.pathName.split('/').filter(Boolean).length;
  const dir = path.join(OUT, pg.pathName);
  fs.mkdirSync(dir, { recursive: true });
  const html = layout({ ...pg, depth, body: pg.body(makeU(depth)) });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

// 404
fs.writeFileSync(path.join(OUT, '404.html'), layout({
  depth: 0, pathName: '404.html', title: `Página não encontrada | ${site.nome}`, description: 'Página não encontrada.',
  body: `${pageHead('Página não encontrada', 'O endereço acessado não existe.')}<section class="sec"><div class="wrap"><a class="btn" href="/">Voltar ao início</a></div></section>`,
}).replace('<meta name="robots" content="index, follow">', '<meta name="robots" content="noindex">').replaceAll('"./', '"/'));

// sitemap e robots
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${SITE_URL}/${p.pathName}</loc><lastmod>${today}</lastmod><priority>${p.pathName === '' ? '1.0' : '0.8'}</priority></url>`).join('\n')}
</urlset>`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

console.log(`Site gerado: ${pages.length} páginas em /dist`);
