// Usado quando o site é publicado como Cloudflare Worker (com arquivos estáticos).
// Os arquivos da pasta dist são servidos direto; só /api/* (login do painel) passa por aqui.
import { onRequestGet as auth } from './functions/api/auth.js';
import { onRequestGet as callback } from './functions/api/callback.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const { pathname } = url;
    // Endereço único para o Google: sem www e sempre com https
    if (url.hostname === 'www.sonnoraaudiovisual.com.br' || (url.protocol === 'http:' && url.hostname.endsWith('sonnoraaudiovisual.com.br'))) {
      url.hostname = 'sonnoraaudiovisual.com.br';
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }
    if (request.method === 'GET' && pathname === '/api/auth') return auth({ request, env, ctx });
    if (request.method === 'GET' && pathname === '/api/callback') return callback({ request, env, ctx });
    return env.ASSETS.fetch(request);
  },
};
