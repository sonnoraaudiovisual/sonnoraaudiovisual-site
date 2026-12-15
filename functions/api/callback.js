// Login do painel (/admin) com GitHub — passo 2: troca o código pelo token e devolve ao painel.
function page(origin, status, payload) {
  const message = `authorization:github:${status}:${JSON.stringify(payload)}`;
  return new Response(
    `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Entrando…</title></head>
<body style="font-family:sans-serif;background:#000;color:#fff;padding:24px">
<p>${status === 'success' ? 'Login concluído. Você já pode fechar esta janela.' : 'Não foi possível entrar. Feche esta janela e tente de novo.'}</p>
<script>
(function () {
  var origin = ${JSON.stringify(origin)};
  var message = ${JSON.stringify(message)};
  if (!window.opener) return;
  function receive(e) {
    if (e.origin !== origin) return;
    window.removeEventListener('message', receive);
    window.opener.postMessage(message, origin);
    setTimeout(function () { window.close(); }, 400);
  }
  window.addEventListener('message', receive);
  window.opener.postMessage('authorizing:github', origin);
})();
</script></body></html>`,
    {
      status: status === 'success' ? 200 : 401,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'Set-Cookie': 'cms_oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0',
      },
    }
  );
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookie = (request.headers.get('Cookie') || '').match(/(?:^|;\s*)cms_oauth_state=([^;]+)/);

  if (!code || !state || !cookie || cookie[1] !== state) {
    return page(url.origin, 'error', { message: 'Sessão de login inválida ou expirada.' });
  }

  const resp = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'sonnora-cms' },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${url.origin}/api/callback`,
    }),
  });
  const data = await resp.json().catch(() => ({}));

  if (!data.access_token) {
    return page(url.origin, 'error', { message: data.error_description || 'Falha ao obter o token do GitHub.' });
  }
  return page(url.origin, 'success', { token: data.access_token, provider: 'github' });
}
