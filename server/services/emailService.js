'use strict';
const sgMail = require('@sendgrid/mail');

let configuredApiKey = null;

/**
 * Đọc cấu hình SendGrid từ biến môi trường và đồng bộ API Key
 */
const getSendGridConfig = () => {
  const apiKey = String(process.env.SENDGRID_API_KEY || '').trim();
  const fromEmail = String(
    process.env.SENDGRID_FROM_EMAIL || process.env.MAIL_FROM_ADDRESS || ''
  ).trim();

  if (!apiKey || !fromEmail || apiKey.includes('YOUR_') || fromEmail.includes('YOUR_')) {
    return null;
  }

  if (configuredApiKey !== apiKey) {
    sgMail.setApiKey(apiKey);
    configuredApiKey = apiKey;
  }

  return {
    apiKey,
    fromEmail,
    fromName: String(process.env.MAIL_FROM_NAME || 'TaskFlow (No-Reply)').trim(),
    replyTo: String(process.env.MAIL_REPLY_TO || 'no-reply@taskflow.vn').trim(),
  };
};

const isEmailConfigured = () => !!getSendGridConfig();
const getFromEmail = () => getSendGridConfig()?.fromEmail || null;

/**
 * Trích xuất lỗi rõ ràng từ phản hồi SendGrid API
 */
const extractSendGridError = (err) => {
  const apiErrors = err?.response?.body?.errors;
  if (Array.isArray(apiErrors) && apiErrors.length > 0) {
    return apiErrors.map((e) => e.message).join('; ');
  }
  return err?.message || 'Lỗi gửi email qua SendGrid';
};

/**
 * Hàm gửi email tự động (No-Reply) dùng chung qua SendGrid HTTPS API (cổng 443)
 */
const sendViaSendGrid = async ({ to, fromName, subject, html }) => {
  const cfg = getSendGridConfig();
  if (!cfg) {
    console.warn('⚠️ [EmailService] Chưa cấu hình SENDGRID_API_KEY hoặc SENDGRID_FROM_EMAIL trong .env.');
    return {
      success: false,
      notConfigured: true,
      message: 'Chưa cấu hình SENDGRID_API_KEY hoặc SENDGRID_FROM_EMAIL trên server.',
    };
  }

  try {
    const [response] = await sgMail.send({
      to,
      from: {
        email: cfg.fromEmail,
        name: fromName || cfg.fromName,
      },
      replyTo: cfg.replyTo,
      subject,
      html,
      headers: {
        'Auto-Submitted': 'auto-generated',
        'X-Auto-Response-Suppress': 'All',
        Precedence: 'bulk',
      },
    });
    const messageId = response?.headers?.['x-message-id'] || 'sendgrid-ok';
    return { success: true, messageId };
  } catch (err) {
    const errorMsg = extractSendGridError(err);
    console.error(`❌ [SendGrid] Gửi tới ${to} thất bại:`, errorMsg);
    return { success: false, error: errorMsg };
  }
};

/**
 * 1. Gửi mã OTP xác thực 6 chữ số (hiệu lực 5 phút)
 */
const sendOtpEmail = async (toEmail, otpCode) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 10px;">
      <h2 style="color: #2563eb; margin-top: 0;">Xác thực tài khoản TaskFlow</h2>
      <p>Mã OTP của bạn là:</p>
      <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #111827; background: #f3f4f6; padding: 14px 20px; border-radius: 8px; text-align: center; margin: 16px 0;">
        ${otpCode}
      </div>
      <p style="color: #4b5563; font-size: 13px;">Mã có hiệu lực trong vòng <strong>5 phút</strong>. Vui lòng không chia sẻ mã này cho bất kỳ ai.</p>
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
      <p style="color: #9ca3af; font-size: 12px; margin-bottom: 0;">Đây là email tự động (No-Reply) từ hệ thống TaskFlow. Vui lòng không trả lời email này.</p>
    </div>
  `;

  return sendViaSendGrid({
    to: toEmail,
    fromName: process.env.MAIL_FROM_NAME || 'TaskFlow Security (No-Reply)',
    subject: `[TaskFlow] Mã xác thực OTP của bạn là ${otpCode}`,
    html,
  });
};

/**
 * 2. Gửi email liên kết đặt lại mật khẩu (dùng làm fallback nếu cần)
 */
const sendPasswordResetEmail = async (toEmail, userName, resetUrl) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 10px;">
      <h2 style="color: #2563eb; margin-top: 0;">TaskFlow — Đặt lại mật khẩu</h2>
      <p>Xin chào <strong>${userName || 'bạn'}</strong>,</p>
      <p>Nhấn nút bên dưới để đặt mật khẩu mới (liên kết có hiệu lực 1 giờ):</p>
      <p style="text-align: center; margin: 26px 0;">
        <a href="${resetUrl}" style="background: #2563eb; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">
          Đặt lại mật khẩu
        </a>
      </p>
      <p style="font-size: 12px; color: #6b7280;">Đây là email tự động (No-Reply), vui lòng không trả lời. Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>
    </div>
  `;

  return sendViaSendGrid({
    to: toEmail,
    subject: '[TaskFlow] Đặt lại mật khẩu',
    html,
  });
};

/**
 * 3. Gửi email kiểm tra kết nối SendGrid (dùng cho Admin System & script test)
 */
const sendTestEmail = async (toEmail) => {
  const cfg = getSendGridConfig();
  const fromEmail = cfg?.fromEmail || '';
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 24px; color: #333; max-width: 560px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px;">
      <h2 style="color: #2563eb; margin-top: 0;">🎉 Kết nối SendGrid TaskFlow thành công!</h2>
      <p>Email này xác nhận hệ thống gửi thư qua <strong>SendGrid HTTPS API (cổng 443)</strong> đã hoạt động ổn định.</p>
      <div style="background: #f8fafc; border-left: 4px solid #2563eb; padding: 12px 16px; margin: 16px 0;">
        <p style="margin: 4px 0;"><strong>Thời gian gửi:</strong> ${new Date().toLocaleString('vi-VN')}</p>
        <p style="margin: 4px 0;"><strong>Người gửi:</strong> ${fromEmail}</p>
        <p style="margin: 4px 0;"><strong>Người nhận:</strong> ${toEmail}</p>
      </div>
      <p>Chức năng <strong>gửi mã OTP xác thực qua Email</strong> đã sẵn sàng hoạt động trên cả Local và Cloud (Render).</p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
      <p style="font-size: 12px; color: #94a3b8; margin-bottom: 0;">Đây là email tự động (No-Reply) từ TaskFlow. Vui lòng không trả lời email này.</p>
    </div>
  `;

  return sendViaSendGrid({
    to: toEmail,
    subject: '[TaskFlow] Kiểm tra cấu hình SendGrid Email thành công ✅',
    html,
  });
};

module.exports = {
  getSendGridConfig,
  isEmailConfigured,
  getFromEmail,
  sendEmail: sendViaSendGrid,
  sendOtpEmail,
  sendPasswordResetEmail,
  sendTestEmail,
};
