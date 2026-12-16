/*
 * Mantém ativo o projeto Supabase do blog no plano gratuito.
 *
 * O Supabase Free pausa um projeto após 7 dias sem requisições. Quando isso
 * aconteceu em dezembro de 2026, o painel /admin/ saiu do ar e todo build
 * passou a falhar no sync:blog, sem ninguém perceber.
 *
 * Este Worker faz uma consulta mínima (um id, no máximo uma linha) por Cron
 * Trigger. Roda no Cloudflare e não no GitHub Actions porque o GitHub desativa
 * workflows agendados de repositórios públicos após 60 dias sem commits, que
 * é a situação normal de um site de cliente estável.
 *
 * Implantação (painel do Cloudflare, Workers & Pages):
 *   1. Create application > Start with Hello World, nome "keep-alive-supabase".
 *   2. Edit code: substituir pelo conteúdo deste arquivo e Deploy.
 *   3. Settings > Variables and Secrets:
 *        SUPABASE_URL  (texto)   https://azrqjnvalsidrkyvwsro.supabase.co
 *        SUPABASE_KEY  (secret)  a mesma PUBLIC_SUPABASE_PUBLISHABLE_KEY do site
 *   4. Settings > Trigger events > Cron Triggers: 0 12 * * 1,4
 *      (segunda e quinta, 09h de Brasília; o maior intervalo é de 4 dias).
 */
export default {
  async scheduled(controller, env) {
    const response = await fetch(
      `${env.SUPABASE_URL}/rest/v1/blog_posts?select=id&limit=1`,
      { headers: { apikey: env.SUPABASE_KEY } },
    );

    // Uma falha aparece no log do Worker e nas métricas de erro do Cloudflare.
    if (!response.ok) {
      throw new Error(`[keep-alive] Supabase respondeu HTTP ${response.status}`);
    }
    console.log(`[keep-alive] Supabase ativo (HTTP ${response.status}).`);
  },
};
