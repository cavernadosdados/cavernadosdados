import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const PUBLIC_APP_URL = "https://cavernadosdados.lovable.app";
const DISCORD_WEBHOOK_RE =
  /^https:\/\/(canary\.|ptb\.)?discord(app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/i;

function formatBrazilDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    weekday: "long",
    day: "2-digit",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // ----- AUTH: must be a logged-in caller -----
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authErr } = await userClient.auth.getUser();
    if (authErr || !user) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const payload = await req.json();
    const { type, table_title, table_id } = payload;
    const rawWebhookUrl = typeof payload.webhook_url === "string" ? payload.webhook_url.trim() : "";

    // ----- AUTHZ: only the master of the table can trigger Discord posts,
    // and the webhook URL must match the one stored for that table.
    if (!table_id || typeof table_id !== "string") {
      return new Response(JSON.stringify({ error: "missing_table_id" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { data: tableRow, error: tableErr } = await userClient
      .from("tables")
      .select("id, master_id")
      .eq("id", table_id)
      .maybeSingle();
    if (tableErr || !tableRow || tableRow.master_id !== user.id) {
      return new Response(JSON.stringify({ error: "forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { data: storedWebhook } = await userClient.rpc("get_my_campaign_discord_webhook", {
      _table_id: table_id,
    });
    const allowedUrl = (typeof storedWebhook === "string" ? storedWebhook : "").trim();
    const targetUrl = type === "test" ? rawWebhookUrl : (rawWebhookUrl || allowedUrl);

    // For non-test events, the destination must match the stored table webhook.
    if (type !== "test" && (!allowedUrl || allowedUrl !== targetUrl)) {
      return new Response(JSON.stringify({ error: "webhook_url_mismatch" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!targetUrl || !DISCORD_WEBHOOK_RE.test(targetUrl)) {
      return new Response(JSON.stringify({ error: "URL de webhook inválida" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const tableUrl = `${PUBLIC_APP_URL}/dashboard/mesa/${table_id}`;
    let body: Record<string, unknown>;

    if (type === "test") {
      body = {
        content: "🎲 **Caverna dos Dados**: Conexão estabelecida com sucesso!",
        embeds: [{
          title: "✅ Webhook Conectado",
          description: "Este canal está pronto para receber notificações da sua mesa de RPG.",
          color: 0xCBA35C,
        }],
      };
    } else if (type === "next_session_scheduled") {
      const { next_session_date, schedule_time, platform, is_reschedule } = payload;
      if (!next_session_date || typeof next_session_date !== "string" || Number.isNaN(Date.parse(next_session_date))) {
        return new Response(JSON.stringify({ error: "invalid_next_session_date" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const unixSec = Math.floor(Date.parse(next_session_date) / 1000);
      const brLabel = formatBrazilDateTime(next_session_date);
      const fields: Array<{ name: string; value: string; inline?: boolean }> = [
        {
          name: "🗓️ Data e Horário",
          value: `<t:${unixSec}:F> (<t:${unixSec}:R>)\n${brLabel} (GMT-3)`,
        },
      ];
      if (platform && typeof platform === "string") {
        fields.push({ name: "🎮 Plataforma", value: platform, inline: true });
      }
      if (schedule_time && typeof schedule_time === "string") {
        fields.push({ name: "⏰ Rotina da Mesa", value: schedule_time, inline: true });
      }
      fields.push({
        name: "✅ Presença",
        value: `[Confirmar presença na mesa](${tableUrl})`,
      });

      body = {
        embeds: [{
          author: { name: table_title || "Caverna dos Dados" },
          title: is_reschedule ? "📅 Próxima Sessão Remarcada!" : "📅 Próxima Sessão Agendada!",
          description: is_reschedule
            ? `O mestre atualizou a data da próxima sessão de **${table_title || "sua campanha"}**. Confirme sua presença na plataforma!`
            : `A próxima sessão de **${table_title || "sua campanha"}** foi marcada. Prepare sua ficha e confirme presença!`,
          color: 0xCBA35C,
          fields,
          footer: { text: "Caverna dos Dados • Agenda da Campanha" },
          timestamp: new Date().toISOString(),
        }],
      };
    } else if (type === "session_end") {
      const {
        session_number,
        session_title,
        narrative,
        attended_count,
        total_players,
        notify_players,
      } = payload;
      const cleanNarrative = typeof narrative === "string" ? narrative.trim() : "";
      const excerpt = cleanNarrative.length > 1200
        ? `${cleanNarrative.slice(0, 1197).trimEnd()}...`
        : cleanNarrative;
      const heading = session_number
        ? `⚔️ Sessão ${session_number}${session_title ? `: ${session_title}` : " Encerrada"}`
        : "⚔️ Aventura Finalizada!";
      const description = excerpt
        ? `${excerpt}\n\n*O mestre fechou o diário desta rodada em **${table_title || "sua campanha"}**.*`
        : `O mestre encerrou a sessão de **${table_title || "hoje"}** e selou o novo capítulo no Diário da Campanha.`;
      const fields: Array<{ name: string; value: string; inline?: boolean }> = [];
      if (typeof total_players === "number" && total_players > 0) {
        fields.push({
          name: "🛡️ Presença",
          value: `${attended_count ?? 0}/${total_players} aventureiro(s) presente(s)`,
          inline: true,
        });
      }
      if (notify_players !== false) {
        fields.push({
          name: "📋 Avaliar Sessão",
          value: `[Clique aqui para avaliar](${tableUrl})`,
          inline: true,
        });
      }
      fields.push({
        name: "📖 Diário da Campanha",
        value: `[Ler capítulo e escrever relato](${tableUrl})`,
      });

      body = {
        embeds: [{
          author: { name: table_title || "Caverna dos Dados" },
          title: heading,
          description,
          color: 0xCBA35C,
          footer: { text: "Caverna dos Dados • Diário da Rodada" },
          timestamp: new Date().toISOString(),
          fields,
        }],
      };
    } else if (type === "diary_entry") {
      const { session_number, session_title, summary, pinned_report } = payload;
      const fields: any[] = [];
      if (pinned_report) {
        fields.push({
          name: `📌 Relato Oficial — ${pinned_report.character_name}`,
          value: `*"${String(pinned_report.content).slice(0, 1000)}"*`,
        });
      }
      fields.push({
        name: "📖 Ver no diário",
        value: `[Abrir campanha](${tableUrl})`,
      });

      body = {
        embeds: [{
          author: { name: table_title || "Caverna dos Dados" },
          title: `📜 Sessão ${session_number}: ${session_title || "Diário"}`,
          description: String(summary || "").slice(0, 4000),
          color: 0xCBA35C,
          fields,
          footer: { text: "Caverna dos Dados • Diário da Campanha" },
          timestamp: new Date().toISOString(),
        }],
      };
    } else {
      return new Response(JSON.stringify({ error: "Tipo inválido" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const discordRes = await fetch(targetUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!discordRes.ok) {
      const text = await discordRes.text();
      return new Response(JSON.stringify({ error: `Discord retornou ${discordRes.status}: ${text}` }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
