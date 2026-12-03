'use strict';
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env'), override: true });
const { isEmailConfigured, getFromEmail, sendTestEmail } = require('../services/emailService');

const apiKey = process.env.SENDGRID_API_KEY;
const fromEmail = getFromEmail();

console.log('--------------------------------------------------');
console.log('📧 TaskFlow — Kiểm tra kết nối SendGrid API (HTTPS 443)');
console.log('--------------------------------------------------');
console.log(`- SENDGRID_FROM_EMAIL: ${fromEmail || '(chưa cấu hình)'}`);
console.log(`- SENDGRID_API_KEY: ${apiKey ? '****** (độ dài: ' + apiKey.length + ' ký tự)' : '(chưa cấu hình)'}`);

if (!isEmailConfigured()) {
  console.error('\n❌ LỖI: Chưa cấu hình SENDGRID_API_KEY hoặc SENDGRID_FROM_EMAIL trong server/.env');
  process.exit(1);
}

const targetEmail = process.argv[2] || fromEmail;
console.log(`\n⏳ Đang gửi thư thử nghiệm qua SendGrid tới: ${targetEmail}...`);

(async () => {
  const result = await sendTestEmail(targetEmail);
  if (result.success) {
    console.log(`\n🎉 ĐÃ GỬI THÀNH CÔNG! MessageId: ${result.messageId}`);
    console.log(`👉 Hãy kiểm tra hộp thư đến (hoặc Spam) của: ${targetEmail}`);
    process.exit(0);
  } else {
    console.error('\n❌ Gửi thư thất bại:', result.error || result.message);
    process.exit(1);
  }
})();
