import { describe, expect, it } from "vitest";
import {
  extractScheduleClockTime,
  isValidDiscordWebhookUrl,
  shouldNotifyNextSessionSchedule,
} from "@/lib/discordWebhook";

const VALID_WEBHOOK = "https://discord.com/api/webhooks/123456789012345678/AbCdEfGhIjKlMnOpQrStUvWxYz";
const NOW = Date.parse("2026-12-01T20:00:00.000Z");

describe("discord webhook helpers", () => {
  it("accepts standard, canary, ptb and discordapp webhook URLs and rejects invalid ones", () => {
    expect(isValidDiscordWebhookUrl(VALID_WEBHOOK)).toBe(true);
    expect(isValidDiscordWebhookUrl("https://discordapp.com/api/webhooks/123/abc_def-1")).toBe(true);
    expect(isValidDiscordWebhookUrl("https://canary.discord.com/api/webhooks/123/token-9")).toBe(true);
    expect(isValidDiscordWebhookUrl("https://ptb.discord.com/api/webhooks/123/token_9")).toBe(true);
    expect(isValidDiscordWebhookUrl("https://example.com/api/webhooks/123/token")).toBe(false);
    expect(isValidDiscordWebhookUrl("https://discord.com/api/webhooks/")).toBe(false);
    expect(isValidDiscordWebhookUrl("")).toBe(false);
  });

  it("notifies only when a future session is newly scheduled or rescheduled with a valid webhook", () => {
    const futureA = "2026-12-10T23:00:00.000Z";
    const futureASameInstant = "2026-12-10T20:00:00-03:00";
    const futureB = "2026-12-17T23:00:00.000Z";
    const past = "2026-11-20T23:00:00.000Z";

    expect(shouldNotifyNextSessionSchedule(null, futureA, VALID_WEBHOOK, NOW)).toBe(true);
    expect(shouldNotifyNextSessionSchedule(futureA, futureB, VALID_WEBHOOK, NOW)).toBe(true);
    expect(shouldNotifyNextSessionSchedule(futureA, futureASameInstant, VALID_WEBHOOK, NOW)).toBe(false);
    expect(shouldNotifyNextSessionSchedule(futureA, null, VALID_WEBHOOK, NOW)).toBe(false);
    expect(shouldNotifyNextSessionSchedule(null, past, VALID_WEBHOOK, NOW)).toBe(false);
    expect(shouldNotifyNextSessionSchedule(null, futureA, "", NOW)).toBe(false);
  });

  it("extracts HH:mm from plain times and composed weekday schedules", () => {
    expect(extractScheduleClockTime("19:30")).toBe("19:30");
    expect(extractScheduleClockTime("Sextas às 21:15")).toBe("21:15");
    expect(extractScheduleClockTime("")).toBe("20:00");
    expect(extractScheduleClockTime(null)).toBe("20:00");
  });
});