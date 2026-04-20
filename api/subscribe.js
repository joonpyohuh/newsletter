import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
)

const resend = new Resend(process.env.RESEND_API_KEY)

const welcomeEmailHtml = (email) => `
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>바이브코딩 뉴스레터</title>
</head>
<body style="margin:0;padding:0;background:#f8f9fa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8f9fa;padding:48px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,0.06);">

          <!-- Header -->
          <tr>
            <td style="padding:36px 36px 28px;border-bottom:1px solid #f1f3f5;">
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="background:#eff6ff;border-radius:20px;padding:6px 14px;">
                    <span style="font-size:12px;font-weight:600;color:#3b82f6;letter-spacing:0.02em;">Newsletter</span>
                  </td>
                </tr>
              </table>
              <p style="margin:16px 0 0;font-size:22px;font-weight:700;color:#111827;line-height:1.4;">
                바이브코딩 뉴스레터에<br/>오신 것을 환영해요 🎉
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:28px 36px;">
              <p style="margin:0 0 8px;font-size:14px;color:#6b7280;">안녕하세요,</p>
              <p style="margin:0 0 20px;font-size:15px;font-weight:600;color:#111827;">바이브코딩입니다.</p>

              <p style="margin:0 0 20px;font-size:14px;color:#374151;line-height:1.7;">
                <strong>8주 만에 제품을 런칭하는 실전 워크플로우</strong>에 합류하신 것을 진심으로 환영합니다.<br/><br/>
                AI와 함께 코딩하는 새로운 방식, 아이디어를 빠르게 제품으로 만드는 노하우를 매주 화요일에 보내드릴게요.
              </p>

              <!-- Highlight Box -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8faff;border-radius:12px;border:1px solid #e0eaff;margin-bottom:24px;">
                <tr>
                  <td style="padding:20px 24px;">
                    <p style="margin:0 0 12px;font-size:12px;font-weight:600;color:#3b82f6;text-transform:uppercase;letter-spacing:0.08em;">곧 받게 될 내용</p>
                    <table cellpadding="0" cellspacing="0">
                      <tr><td style="padding:4px 0;font-size:13px;color:#374151;">⚡ AI 활용 실전 개발 워크플로우</td></tr>
                      <tr><td style="padding:4px 0;font-size:13px;color:#374151;">🚀 0→1 제품 런칭 레시피</td></tr>
                      <tr><td style="padding:4px 0;font-size:13px;color:#374151;">💡 Vibe Coding 트렌드 & 인사이트</td></tr>
                    </table>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 24px;font-size:14px;color:#374151;line-height:1.7;">
                곧 첫 번째 레시피와 함께 찾아뵙겠습니다. 기대해주세요!
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:20px 36px 32px;border-top:1px solid #f1f3f5;">
              <p style="margin:0;font-size:12px;color:#9ca3af;line-height:1.6;">
                ${email}으로 발송됐어요.<br/>
                구독을 원하지 않으시면 언제든지 취소하실 수 있어요.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { email, required_consent, marketing_consent } = req.body

  if (!email || !required_consent) {
    return res.status(400).json({ error: '이메일과 필수 동의가 필요해요.' })
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: '올바른 이메일 형식을 입력해주세요.' })
  }

  // 1. Supabase에 저장
  let dbError = null
  if (process.env.VITE_SUPABASE_URL && process.env.VITE_SUPABASE_ANON_KEY) {
    const { error } = await supabase
      .from('subscribers')
      .insert([{ email, required_consent, marketing_consent, subscribed_at: new Date().toISOString() }])

    if (error) {
      if (error.code === '23505') {
        return res.status(409).json({ error: '이미 구독 중인 이메일이에요.' })
      }
      dbError = error.message
      console.error('Supabase error:', error)
    }
  }

  // 2. 웰컴 메일 발송 (DB 실패해도 시도)
  let mailError = null
  if (process.env.RESEND_API_KEY) {
    try {
      const { error } = await resend.emails.send({
        from: '바이브코딩 <onboarding@resend.dev>',
        to: [email],
        subject: '바이브코딩 뉴스레터 구독을 감사드립니다! 🚀',
        html: welcomeEmailHtml(email),
      })
      if (error) {
        mailError = error.message
        console.error('Resend error:', error)
      }
    } catch (err) {
      mailError = err.message
      console.error('Resend exception:', err)
    }
  }

  return res.status(200).json({
    success: true,
    mailSent: !mailError,
    dbSaved: !dbError,
  })
}
