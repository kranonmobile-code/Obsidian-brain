// Optional transactional mail through Resend. When RESEND_API_KEY is absent
// nothing is sent and the caller carries on; the code is shown on screen and
// in the admin page instead.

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

export type MailTexts = {
  applied: (voornaam: string) => { subject: string; text: string };
  approved: (voornaam: string, code: string, kortingPct: number, siteUrl: string) => { subject: string; text: string };
  notifyOwner: (voornaam: string, achternaam: string, email: string, instagram: string, code: string, adminUrl: string) => { subject: string; text: string };
};

export const texts: MailTexts = {
  applied: (voornaam) => ({
    subject: 'VEYR Ambassadors — we got your application',
    text: `Hi ${voornaam},\n\nThanks for applying to the VEYR ambassador program. We read every application ourselves and will email your personal code as soon as it is approved.\n\n— VEYR`,
  }),
  approved: (voornaam, code, kortingPct, siteUrl) => ({
    subject: `Your VEYR code: ${code}`,
    text: `Hi ${voornaam},\n\nYou're in. Your personal code is ${code}. Anyone who enters it at checkout on ${siteUrl} gets ${kortingPct}% off, and every paid order with your code earns you a commission.\n\nA few rules:\n• Say that it's your ambassador code when you share it (#ad or "affiliate" is enough).\n• Your own orders don't earn commission.\n• Commissions become payable once the 14-day return window has passed, and we transfer them to your IBAN.\n\nQuestions? Reply to this email.\n\n— VEYR`,
  }),
  notifyOwner: (voornaam, achternaam, email, instagram, code, adminUrl) => ({
    subject: `Nieuwe ambassador-aanvraag: ${voornaam} ${achternaam}`,
    text: `${voornaam} ${achternaam} (${email}${instagram ? ', @' + instagram : ''}) vraagt code ${code}.\n\nBeoordelen: ${adminUrl}`,
  }),
};
