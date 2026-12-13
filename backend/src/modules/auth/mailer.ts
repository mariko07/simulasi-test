import nodemailer, { type Transporter } from 'nodemailer';
import { loadEnv } from '../../config/env';

let transporter: Transporter | undefined;

export const mailConfigured = () => !!loadEnv().SMTP_HOST;

function getTransporter() {
  if (!transporter) {
    const env = loadEnv();
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST, port: env.SMTP_PORT, secure: env.SMTP_SECURE,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    });
  }
  return transporter;
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);

export async function sendPasswordResetEmail(to: string, name: string, link: string, minutes: number) {
  const env = loadEnv();
  if (!mailConfigured()) {
    // Development without SMTP: show the link so the flow can still be tested.
    console.log(`[password reset] ${to}: ${link}`);
    return;
  }
  await getTransporter().sendMail({
    from: env.MAIL_FROM, to,
    subject: 'Atur ulang kata sandi Simulasi Test',
    text: `Halo ${name},\n\nKami menerima permintaan untuk mengatur ulang kata sandi akun Anda. Buka tautan berikut dalam ${minutes} menit:\n\n${link}\n\nJika Anda tidak meminta ini, abaikan email ini; kata sandi Anda tidak berubah.\n\nSimulasi Test`,
    html: `<p>Halo ${escapeHtml(name)},</p><p>Kami menerima permintaan untuk mengatur ulang kata sandi akun Anda. Tautan berlaku ${minutes} menit.</p><p><a href="${escapeHtml(link)}" style="display:inline-block;padding:10px 18px;border-radius:10px;background:#0F9E9A;color:#fff;text-decoration:none;font-weight:bold">Atur Ulang Kata Sandi</a></p><p style="color:#687D78;font-size:13px">Jika tombol tidak berfungsi, salin tautan ini: ${escapeHtml(link)}</p><p style="color:#687D78;font-size:13px">Jika Anda tidak meminta ini, abaikan email ini; kata sandi Anda tidak berubah.</p>`,
  });
}
