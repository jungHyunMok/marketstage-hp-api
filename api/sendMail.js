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
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; margin: 0; padding: 0; background: #1A1A2E; color: #E4E4E7; }
    .wrap { max-width: 560px; margin: 0 auto; padding: 32px 24px; }
    .title { font-size: 28px; font-weight: 700; color: #fff; margin: 0 0 12px 0; letter-spacing: -0.02em; }
    .subtitle { font-size: 14px; color: #A1A1AA; margin: 0 0 28px 0; line-height: 1.5; }
    .field { background: #2C2C40; border-radius: 12px; padding: 14px 16px; margin-bottom: 12px; border: 1px solid rgba(255,255,255,0.06); }
    .field-label { font-size: 12px; color: #71717A; margin-bottom: 6px; font-weight: 500; }
    .field-value { font-size: 15px; color: #E4E4E7; }
    .message-box { background: #2C2C40; border-radius: 12px; padding: 16px; margin-top: 12px; border: 1px solid rgba(129, 140, 248, 0.45); box-shadow: 0 0 20px rgba(129, 140, 248, 0.08); }
    .message-label { font-size: 12px; color: #71717A; margin-bottom: 8px; font-weight: 500; }
    .message-value { font-size: 15px; color: #E4E4E7; white-space: pre-wrap; word-break: break-word; line-height: 1.6; }
    a.mailto { color: #818CF8; text-decoration: none; }
    .footer { margin-top: 24px; font-size: 13px; color: #71717A; }
  </style>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #1A1A2E; color: #E4E4E7; margin: 0; padding: 0;">
  <div class="wrap" style="max-width: 560px; margin: 0 auto; padding: 32px 24px;">
    <h1 class="title" style="font-size: 28px; font-weight: 700; color: #fff; margin: 0 0 12px 0;">Contact</h1>
    <p class="subtitle" style="font-size: 14px; color: #A1A1AA; margin: 0 0 28px 0; line-height: 1.5;">도입 문의, 파트너십, 미디어/협업 등 무엇이든 편하게 남겨주세요. (영업일 기준 빠르게 회신드립니다.)</p>

    <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 12px;">
      <tr>
        <td width="50%" style="padding-right: 6px; vertical-align: top;">
          <div class="field" style="background: #2C2C40; border-radius: 12px; padding: 14px 16px; border: 1px solid rgba(255,255,255,0.06);">
            <div class="field-label" style="font-size: 12px; color: #71717A; margin-bottom: 6px; font-weight: 500;">성함</div>
            <div class="field-value" style="font-size: 15px; color: #E4E4E7;">${escapeHtml(name)}</div>
          </div>
        </td>
        <td width="50%" style="padding-left: 6px; vertical-align: top;">
          <div class="field" style="background: #2C2C40; border-radius: 12px; padding: 14px 16px; border: 1px solid rgba(255,255,255,0.06);">
            <div class="field-label" style="font-size: 12px; color: #71717A; margin-bottom: 6px; font-weight: 500;">이메일</div>
            <div class="field-value" style="font-size: 15px; color: #E4E4E7;"><a href="mailto:${encodeURIComponent(email)}" style="color: #818CF8; text-decoration: none;">${escapeHtml(email)}</a></div>
          </div>
        </td>
      </tr>
    </table>

    <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom: 12px;">
      <tr>
        <td width="50%" style="padding-right: 6px; vertical-align: top;">
          <div class="field" style="background: #2C2C40; border-radius: 12px; padding: 14px 16px; border: 1px solid rgba(255,255,255,0.06);">
            <div class="field-label" style="font-size: 12px; color: #71717A; margin-bottom: 6px; font-weight: 500;">문의 유형 선택</div>
            <div class="field-value" style="font-size: 15px; color: #E4E4E7;">${escapeHtml(contactType)}</div>
          </div>
        </td>
        <td width="50%" style="padding-left: 6px; vertical-align: top;">
          <div class="field" style="background: #2C2C40; border-radius: 12px; padding: 14px 16px; border: 1px solid rgba(255,255,255,0.06);">
            <div class="field-label" style="font-size: 12px; color: #71717A; margin-bottom: 6px; font-weight: 500;">회사/팀명 (선택)</div>
            <div class="field-value" style="font-size: 15px; color: #E4E4E7;">${escapeHtml(companyName)}</div>
          </div>
        </td>
      </tr>
    </table>

    <div class="message-box" style="background: #2C2C40; border-radius: 12px; padding: 16px; border: 1px solid rgba(129, 140, 248, 0.45); box-shadow: 0 0 20px rgba(129, 140, 248, 0.08);">
      <div class="message-label" style="font-size: 12px; color: #71717A; margin-bottom: 8px; font-weight: 500;">문의 내용을 자세히 적어주세요 (예: 카테고리, 운영 방식, 필요 기능 등)</div>
      <div class="message-value" style="font-size: 15px; color: #E4E4E7; white-space: pre-wrap; word-break: break-word; line-height: 1.6;">${escapeHtml(contactMessage)}</div>
    </div>

    <p class="footer" style="margin-top: 24px; font-size: 13px; color: #71717A;">위 이메일을 클릭하면 해당 주소로 메일을 보낼 수 있습니다.</p>
  </div>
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
