// Mesa Toledo — Proxy Seguro para Claude API
// Deploy: Cloudflare Workers (gratuito)
// Função: receber requisições da Mesa, validar autenticação, encaminhar à API do Claude

export default {
  async fetch(request, env) {
    // Origens permitidas (Mesa em produção e localhost para testes)
    const ALLOWED_ORIGINS = [
      'https://toledocapital.github.io',
      'http://localhost:8080',
      'http://127.0.0.1:8080'
    ];

    const origin = request.headers.get('Origin') || '';
    const allowedOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];

    const corsHeaders = {
      'Access-Control-Allow-Origin': allowedOrigin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Team-Token',
      'Access-Control-Max-Age': '86400',
    };

    // Preflight CORS
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    // Apenas POST
    if (request.method !== 'POST') {
      return jsonResponse(405, { erro: 'Método não permitido' }, corsHeaders);
    }

    // Verificar origem
    if (!ALLOWED_ORIGINS.includes(origin)) {
      return jsonResponse(403, { erro: 'Origem não autorizada' }, corsHeaders);
    }

    try {
      const body = await request.json();

      // Autenticação por token da equipe
      const token = request.headers.get('X-Team-Token') || body.token;
      if (!token || token !== env.TEAM_TOKEN) {
        return jsonResponse(401, { erro: 'Token inválido' }, corsHeaders);
      }

      // Validações básicas
      if (!body.messages || !Array.isArray(body.messages) || body.messages.length === 0) {
        return jsonResponse(400, { erro: 'Mensagens obrigatórias' }, corsHeaders);
      }

      // Limite de tokens por requisição (segurança contra consumo excessivo)
      const maxTokens = Math.min(body.max_tokens || 8192, 16384);

      // Modelo (padrão: Sonnet 5.5; administrador pode alterar)
      const allowedModels = [
        'claude-sonnet-5-5',
        'claude-haiku-5-5',
        'claude-opus-5-5',
        'claude-sonnet-4-6'
      ];
      const model = allowedModels.includes(body.model) ? body.model : 'claude-sonnet-5-5';

      // Montar requisição para a API do Claude
      const apiBody = {
        model: model,
        max_tokens: maxTokens,
        messages: body.messages,
      };

      // System prompt (opcional)
      if (body.system) {
        apiBody.system = body.system;
      }

      // Chamar a API do Claude
      const apiResponse = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': env.CLAUDE_API_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify(apiBody),
      });

      const result = await apiResponse.json();

      // Adicionar metadados de uso ao resultado
      if (result.usage) {
        result._mesa = {
          modelo: model,
          input_tokens: result.usage.input_tokens,
          output_tokens: result.usage.output_tokens,
          custo_estimado_usd: estimarCusto(model, result.usage),
          timestamp: new Date().toISOString(),
        };
      }

      return jsonResponse(apiResponse.status, result, corsHeaders);

    } catch (err) {
      return jsonResponse(500, {
        erro: 'Erro interno do proxy',
        detalhe: err.message
      }, corsHeaders);
    }
  }
};

// Estimar custo em USD (para registro)
function estimarCusto(model, usage) {
  const precos = {
    'claude-sonnet-5-5':  { input: 2.0,  output: 10.0 },
    'claude-haiku-5-5':   { input: 0.1,  output: 0.5  },
    'claude-opus-5-5':    { input: 4.0,  output: 20.0 },
    'claude-sonnet-4-6':  { input: 3.0,  output: 15.0 },
  };
  const p = precos[model] || precos['claude-sonnet-5-5'];
  const custoInput = (usage.input_tokens / 1_000_000) * p.input;
  const custoOutput = (usage.output_tokens / 1_000_000) * p.output;
  return Math.round((custoInput + custoOutput) * 10000) / 10000;
}

// Helper para respostas JSON
function jsonResponse(status, body, corsHeaders) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
