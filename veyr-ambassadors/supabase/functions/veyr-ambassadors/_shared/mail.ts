// Optional transactional mail through Resend. When no key is configured nothing is sent
// and the caller carries on; the code is shown on screen, in the portal and in the admin.

import { escapeHtml } from './core.ts';

export interface Mailer {
  send(to: string, subject: string, text: string, html?: string): Promise<void>;
}

export class ResendMailer implements Mailer {
  private key: string;
  private from: string;
  private fetchImpl: typeof fetch;

  constructor(apiKey: string, from: string, fetchImpl: typeof fetch = fetch) {
    this.key = apiKey;
    this.from = from;
    this.fetchImpl = fetchImpl;
  }

  async send(to: string, subject: string, text: string, html?: string): Promise<void> {
    const res = await this.fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: this.from, to: [to], subject, text, html: html ?? `<pre style="font-family:inherit;white-space:pre-wrap">${escapeHtml(text)}</pre>` }),
    });
    if (!res.ok) throw new Error(`resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
}

export const texts = {
  applied: (voornaam: string, dashboardUrl: string) => ({
    subject: 'VEYR Ambassadors — we got your application',
    text: `Hi ${voornaam},\n\nThanks for applying to the VEYR ambassador program. We read every application ourselves and will let you know as soon as your code is ready.\n\nYour dashboard: ${dashboardUrl}\nKeep this link; it is personal and it is where your code and your earnings appear.\n\n— VEYR`,
  }),
  approved: (voornaam: string, code: string, kortingPct: number, siteUrl: string, dashboardUrl: string) => ({
    subject: `Your VEYR code: ${code}`,
    text: `Hi ${voornaam},\n\nYou're in. Your personal code is ${code}. Anyone who enters it at checkout on ${siteUrl} gets ${kortingPct}% off, and every paid order with your code earns you a commission.\n\nYour dashboard: ${dashboardUrl}\nThat link is personal; keep it to yourself.\n\nA few rules:\n• Say that it's your ambassador code when you share it (#ad or "affiliate" is enough).\n• Your own orders don't earn commission.\n• Commissions become payable once the return window has passed, and we transfer them to your IBAN.\n\nQuestions? Reply to this email.\n\n— VEYR`,
  }),
  notifyOwner: (voornaam: string, achternaam: string, email: string, instagram: string, code: string, adminUrl: string) => ({
    subject: `Nieuwe ambassador-aanvraag: ${voornaam} ${achternaam}`,
    text: `${voornaam} ${achternaam} (${email}${instagram ? ', @' + instagram : ''}) vraagt code ${code}.\n\nBeoordelen: ${adminUrl}`,
  }),
};
