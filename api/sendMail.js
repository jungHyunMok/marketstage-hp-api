import nodemailer from 'nodemailer';

function escapeHtml(str) {
  if (str == null || str === '') return '-';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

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

  const { name, email, contactType, companyName, contactMessage } = body;
  if (!email || !contactMessage) {
    res.status(400).json({ error: 'email and contactMessage are required' });
    return;
  }

  const user = (process.env.NAVER_EMAIL || '').trim();
  const pass = (process.env.NAVER_EMAIL_PASSWORD || '').trim();
  const to = (process.env.RECEIVE_EMAIL || '').trim();
  if (!user || !pass || !to || !to.includes('@')) {
    res.status(500).json({
      error: 'Server mail configuration is missing. Set NAVER_EMAIL, NAVER_EMAIL_PASSWORD, RECEIVE_EMAIL in Vercel Environment Variables.',
    });
    return;
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp.naver.com',
    port: 465,
    secure: true,
    auth: { user, pass },
  });

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 560px; margin: 0 auto; padding: 24px; }
    table { width: 100%; border-collapse: collapse; }
    th { text-align: left; padding: 10px 12px; background: #f5f5f5; border: 1px solid #e0e0e0; width: 120px; }
    td { padding: 10px 12px; border: 1px solid #e0e0e0; }
    .label { font-weight: 600; }
    a.mailto { color: #0066cc; text-decoration: none; }
    a.mailto:hover { text-decoration: underline; }
    .message-cell { white-space: pre-wrap; word-break: break-word; }
  </style>
</head>
<body>
  <h2 style="margin-top: 0;">문의가 도착했습니다</h2>
  <table>
    <tr><th>이름</th><td>${escapeHtml(name)}</td></tr>
    <tr><th>이메일</th><td><a class="mailto" href="mailto:${encodeURIComponent(email)}">${escapeHtml(email)}</a></td></tr>
    <tr><th>문의유형</th><td>${escapeHtml(contactType)}</td></tr>
    <tr><th>회사명 / 팀명</th><td>${escapeHtml(companyName)}</td></tr>
    <tr><th>문의내용</th><td class="message-cell">${escapeHtml(contactMessage)}</td></tr>
  </table>
  <p style="margin-top: 20px; font-size: 13px; color: #666;">위 이메일을 클릭하면 해당 주소로 메일을 보낼 수 있습니다.</p>
</body>
</html>
  `.trim();

  const text = [
    '이름: ' + (name || '-'),
    '이메일: ' + email,
    '문의유형: ' + (contactType || '-'),
    '회사명 / 팀명: ' + (companyName || '-'),
    '문의내용:',
    contactMessage,
  ].join('\n');

  try {
    await transporter.sendMail({
      from: `"${(name && String(name).trim()) || '문의'}" <${user}>`,
      to,
      subject: `[문의] ${name ? `${name} (${email})` : email}`,
      text,
      html,
      replyTo: email,
    });
    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to send email' });
  }
}
