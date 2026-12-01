const DISCORD_WEBHOOK_RE =
  /^https:\/\/(canary\.|ptb\.)?discord(app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/i;

export function isValidDiscordWebhookUrl(url?: string | null): boolean {
  if (!url) return false;
  return DISCORD_WEBHOOK_RE.test(url.trim());
}

export function extractScheduleClockTime(scheduleTime?: string | null): string {
  if (!scheduleTime) return "20:00";
  const match = scheduleTime.match(/\b(\d{2}:\d{2})\b/);
  return match ? match[1] : "20:00";
}

export function shouldNotifyNextSessionSchedule(
  previousIso: string | null | undefined,
  nextIso: string | null | undefined,
  webhookUrl: string | null | undefined,
  nowMs: number = Date.now(),
): boolean {
  if (!isValidDiscordWebhookUrl(webhookUrl)) return false;
  if (!nextIso) return false;
  const nextMs = Date.parse(nextIso);
  if (Number.isNaN(nextMs) || nextMs <= nowMs) return false;
  if (previousIso) {
    const prevMs = Date.parse(previousIso);
    if (!Number.isNaN(prevMs) && prevMs === nextMs) return false;
  }
  return true;
}