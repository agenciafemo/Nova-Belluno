/*
 * Mantém ativo o projeto Supabase do blog no plano gratuito.
 *
 * O Supabase Free pausa um projeto após 7 dias sem requisições. Entre outubro
 * e novembro de 2026 isso aconteceu: o painel /admin/ saiu do ar e todo build
 * passou a falhar no sync:blog por semanas, sem ninguém perceber.
 *
 * Este Worker faz uma consulta mínima (um id, no máximo uma linha) por Cron
 * Trigger. A documentação do Supabase não publica a métrica de atividade,
 * só diz que "a few user requests to the database each day" costumam
 * bastar. Duas consultas por semana não bastaram: o projeto foi pausado de
 * novo em 20/12/2026, quatro dias depois de retomado. Por isso roda a cada
 * 4 horas. É redução de risco, não garantia; a garantia documentada é o
 * plano Pro. O aviso de pausa chega por email ao dono da organização cerca
 * de um dia antes.
 *
 * Roda no Cloudflare e não no GitHub Actions porque o GitHub desativa
 * workflows agendados de repositórios públicos após 60 dias sem commits.
 *
 * Implantação (painel do Cloudflare, Workers & Pages):
 *   1. Create application > Start with Hello World, nome "keep-alive-supabase".
 *   2. Edit code: substituir pelo conteúdo deste arquivo e Deploy.
 *   3. Settings > Variables and Secrets:
 *        SUPABASE_URL  (texto)   https://azrqjnvalsidrkyvwsro.supabase.co
 *        SUPABASE_KEY  (secret)  a mesma PUBLIC_SUPABASE_PUBLISHABLE_KEY do site
 *   4. Settings > Trigger events > Cron Triggers, aba Cron expression: usar a
 *      expressão do comentário de linha logo abaixo (a cada 4 horas).
 *      Se usar dias da semana, use os nomes (MON, THU): no Cloudflare, 1 é
 *      domingo, não segunda.
 *      Depois de adicionar o trigger, clicar em Save no rodapé da página.
 */
// Cron Trigger: 0 */4 * * *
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
