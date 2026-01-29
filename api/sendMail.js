import nodemailer from 'nodemailer';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body ?? {};
  } catch {
    res.status(400).json({ error: 'Invalid JSON' });
    return;
  }

  const { name, email, message } = body;
  if (!email || !message) {
    res.status(400).json({ error: 'email and message are required' });
    return;
  }

  const user = process.env.NAVER_EMAIL;
  const pass = process.env.NAVER_EMAIL_PASSWORD;
  const to = process.env.RECEIVE_EMAIL;
  if (!user || !pass || !to) {
    res.status(500).json({ error: 'Server mail configuration is missing' });
    return;
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp.naver.com',
    port: 465,
    secure: true,
    auth: { user, pass },
  });

  try {
    await transporter.sendMail({
      from: `"${name || '문의'}" <${user}>`,
      to,
      subject: `[문의] ${name ? `${name} (${email})` : email}`,
      text: message,
      replyTo: email,
    });
    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to send email' });
  }
}
