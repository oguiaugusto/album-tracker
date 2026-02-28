import 'dotenv/config';
import path from 'path';
import { readFile } from 'fs/promises';
import { Resend } from 'resend';

type TemplateProps = {
  title: string;
  description: string;
  expiration: string;
  ignore: string;
  button: string;
  link: string;
};

class Email {
  private resend = new Resend(process.env.RESEND_API_KEY);

  private async mountTemplate(p: TemplateProps) {
    const escapeHtml = (str: string) => (
      str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
    );

    const templatePath = path.join(__dirname, 'template.html');
    const baseHTML = await readFile(templatePath, 'utf8');

    return baseHTML
      .replace(/\{TITLE\}/g, escapeHtml(p.title))
      .replace(/\{DESCRIPTION\}/g, escapeHtml(p.description))
      .replace(/\{EXPIRATION\}/g, escapeHtml(p.expiration))
      .replace(/\{IGNORE\}/g, escapeHtml(p.ignore))
      .replace(/\{BUTTON\}/g, escapeHtml(p.button))
      .replace(/\{LINK\}/g, escapeHtml(p.link));
  }

  private async sendEmail(recipient: string, subject: string, html: string) {
    return this.resend.emails.send({
      from: 'Album Tracker <support@guiafsantos.dev>',
      to: [recipient],
      subject,
      html,
    });
  }

  public async sendPasswordResetEmail(recipient: string, link: string) {
    const html = await this.mountTemplate({
      title: 'Password Recovery',
      description: 'Someone has requested a password reset for your account',
      expiration: 'This link will expire in 30 minutes',
      ignore: 'If you didn\'t request a password reset or did so by mistake, you can safely ignore this email and nothing will happen.',
      button: 'Reset Password',
      link,
    });

    await this.sendEmail(recipient, 'Password Recovery', html);
  }
}

export default Email;
