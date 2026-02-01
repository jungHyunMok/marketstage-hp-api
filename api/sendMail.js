import nodemailer from 'nodemailer';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
};

function setCors(res) {
  Object.entries(CORS_HEADERS).forEach(([key, value]) => res.setHeader(key, value));
}

function escapeHtml(str) {
  if (str == null || str === '') return '-';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default async function handler(req, res) {
  setCors(res);

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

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

  const logoUrl = (process.env.LOGO_URL || 'https://marketstage.co.kr/assets/companyLogo/mainLogo.png').trim();
  const homepageUrl = 'https://marketstage.co.kr';
  const titleLabel = contactType ? `[문의 / ${escapeHtml(contactType)}]` : '[문의]';

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; margin: 0; padding: 0; background: #E5E7EB; color: #374151; }
    .wrap { max-width: 560px; margin: 0 auto; padding: 32px 24px; }
    .header { text-align: center; margin-bottom: 24px; }
    .header-logo { display: inline-block; vertical-align: middle; margin-right: 8px; }
    .header-brand { font-size: 20px; font-weight: 700; color: #1F2937; vertical-align: middle; }
    .main-title { font-size: 24px; font-weight: 700; color: #374151; margin: 0 0 24px 0; text-align: center; letter-spacing: -0.02em; }
    .card { background: #2D3748; border-radius: 16px; padding: 28px 24px; margin-bottom: 24px; box-shadow: 0 4px 20px rgba(0,0,0,0.12); }
    .card-intro { font-size: 14px; color: #9CA3AF; margin: 0 0 20px 0; }
    .row { border-bottom: 1px solid rgba(255,255,255,0.08); padding: 14px 0; }
    .row:last-child { border-bottom: none; }
    .row-label { font-size: 13px; color: #9CA3AF; margin-bottom: 4px; }
    .row-value { font-size: 15px; color: #fff; font-weight: 500; }
    a.link { color: #60A5FA; text-decoration: none; }
    .btn-wrap { text-align: center; margin-top: 28px; }
    .btn { display: inline-block; padding: 14px 32px; background: linear-gradient(180deg, #4F8CF7 0%, #2563EB 100%); color: #fff; font-size: 15px; font-weight: 600; text-decoration: none; border-radius: 12px; border: none; }
  </style>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #E5E7EB; color: #374151; margin: 0; padding: 0;">
  <div class="wrap" style="max-width: 560px; margin: 0 auto; padding: 32px 24px;">
    <div class="header" style="text-align: center; margin-bottom: 24px;">
      <span class="header-brand" style="font-size: 20px; font-weight: 700; color: #1F2937; vertical-align: middle;">(주)마켓스테이지</span>
    </div>
    <h1 class="main-title" style="font-size: 24px; font-weight: 700; color: #374151; margin: 0 0 24px 0; text-align: center;">${titleLabel}</h1>

    <div class="card" style="background: #2D3748; border-radius: 16px; padding: 28px 24px; margin-bottom: 24px; box-shadow: 0 4px 20px rgba(0,0,0,0.12);">
      <p class="card-intro" style="font-size: 14px; color: #9CA3AF; margin: 0 0 20px 0;">홈페이지에 새로운 문의가 접수되었습니다.</p>

      <div class="row" style="border-bottom: 1px solid rgba(255,255,255,0.08); padding: 14px 0;">
        <div class="row-label" style="font-size: 13px; color: #9CA3AF; margin-bottom: 4px;">성함</div>
        <div class="row-value" style="font-size: 15px; color: #fff; font-weight: 500;">${escapeHtml(name)}</div>
      </div>
      <div class="row" style="border-bottom: 1px solid rgba(255,255,255,0.08); padding: 14px 0;">
        <div class="row-label" style="font-size: 13px; color: #9CA3AF; margin-bottom: 4px;">이메일</div>
        <div class="row-value" style="font-size: 15px; color: #fff; font-weight: 500;"><a href="mailto:${encodeURIComponent(email)}" style="color: #60A5FA; text-decoration: none;">${escapeHtml(email)}</a></div>
      </div>
      <div class="row" style="border-bottom: 1px solid rgba(255,255,255,0.08); padding: 14px 0;">
        <div class="row-label" style="font-size: 13px; color: #9CA3AF; margin-bottom: 4px;">문의 유형 선택</div>
        <div class="row-value" style="font-size: 15px; color: #fff; font-weight: 500;">${escapeHtml(contactType)}</div>
      </div>
      <div class="row" style="border-bottom: 1px solid rgba(255,255,255,0.08); padding: 14px 0;">
        <div class="row-label" style="font-size: 13px; color: #9CA3AF; margin-bottom: 4px;">회사/팀명 (선택)</div>
        <div class="row-value" style="font-size: 15px; color: #fff; font-weight: 500;">${escapeHtml(companyName)}</div>
      </div>
      <div class="row" style="padding: 14px 0;">
        <div class="row-label" style="font-size: 13px; color: #9CA3AF; margin-bottom: 4px;">문의 내용</div>
        <div class="row-value" style="font-size: 15px; color: #fff; font-weight: 500; white-space: pre-wrap; word-break: break-word;">${escapeHtml(contactMessage)}</div>
      </div>
    </div>

    <div class="btn-wrap" style="text-align: center; margin-top: 28px;">
      <a href="${escapeHtml(homepageUrl)}" class="btn" style="display: inline-block; padding: 14px 32px; background: linear-gradient(180deg, #4F8CF7 0%, #2563EB 100%); color: #fff; font-size: 15px; font-weight: 600; text-decoration: none; border-radius: 12px;">마켓스테이지 홈페이지로 이동</a>
    </div>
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
