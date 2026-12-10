'use strict';
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { Op } = require('sequelize');
const jwt = require('jsonwebtoken');
const { User, Task, Project, ProjectMember } = require('../models');
const { setCachedUser, invalidateAuthUser } = require('../config/authUserCache');
const { sendOtpEmail } = require('../services/emailService');

const OTP_EXPIRES_MS = 5 * 60 * 1000; // 5 phút
const generateOtpCode = () => String(crypto.randomInt(100000, 1000000));
const hashOtp = (email, otp) =>
  crypto.createHash('sha256').update(`${String(email).trim().toLowerCase()}:${String(otp).trim()}`).digest('hex');

const verifyUserOtp = (user, otp) => {
  const cleanOtp = String(otp || '').trim();
  if (!/^\d{6}$/.test(cleanOtp)) return false;
  if (!user.password_reset_token || !user.password_reset_expires) return false;
  if (new Date(user.password_reset_expires) <= new Date()) return false;
  return user.password_reset_token === hashOtp(user.email, cleanOtp);
};

/**
 * Tạo, lưu hash OTP (5 phút) vào bảng users và gửi qua SendGrid API
 */
const issueOtpForUser = async (user) => {
  const otpCode = generateOtpCode();
  const otpHash = hashOtp(user.email, otpCode);
  const expires = new Date(Date.now() + OTP_EXPIRES_MS);
  await user.update({ password_reset_token: otpHash, password_reset_expires: expires });
  return sendOtpEmail(user.email, otpCode);
};

const getClientBaseUrl = () =>
  (process.env.CLIENT_URL || process.env.USER_FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');

const FORGOT_PASSWORD_OK_MESSAGE =
  'Nếu email tồn tại trong hệ thống, chúng tôi đã gửi hướng dẫn đặt lại mật khẩu.';

// Configure Multer storage for avatars with strict security rules
const ALLOWED_AVATAR_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
const ALLOWED_AVATAR_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/avatars');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const rawExt = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_AVATAR_EXTS.includes(rawExt) ? rawExt : '.png';
    const uniqueSuffix = `${req.user ? req.user.id : 'anon'}-${Date.now()}-${Math.round(Math.random() * 1e4)}`;
    cb(null, `avatar-${uniqueSuffix}${safeExt}`);
  },
});

exports.avatarUpload = multer({
  storage: avatarStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();
    if (ALLOWED_AVATAR_EXTS.includes(ext) && ALLOWED_AVATAR_MIMES.includes(mime)) {
      cb(null, true);
    } else {
      cb(new Error('Chỉ chấp nhận file hình ảnh hợp lệ (JPG, PNG, WEBP, GIF), tối đa 5MB'));
    }
  },
});

// Helper to remove old avatar if stored locally
const removeLocalAvatar = (avatarUrl) => {
  if (!avatarUrl || !avatarUrl.startsWith('/uploads/avatars/')) return;
  try {
    const filename = path.basename(avatarUrl);
    const fullPath = path.join(__dirname, '../uploads/avatars', filename);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch (err) {
    console.error('Lỗi khi xóa avatar cũ:', err.message);
  }
};

const isProd = process.env.NODE_ENV === 'production';
const getCookieOptions = () => {
  // FE (Vercel) và BE (Render) khác domain → refresh cookie cần SameSite=None
  const crossSite = Boolean(process.env.CLIENT_URL || process.env.USER_FRONTEND_URL);
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd && crossSite ? 'none' : isProd ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
};

const generateTokens = (user) => {
  const payload = { id: user.id, role: user.role, email: user.email };
  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
  const refreshToken = jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET, { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN });
  return { accessToken, refreshToken };
};

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(409).json({ success: false, message: 'Email đã tồn tại' });

    const user = await User.create({ name, email, password_hash: password, role: 'user' });
    const { accessToken, refreshToken } = generateTokens(user);
    setCachedUser(user);
    res.cookie('refreshToken', refreshToken, getCookieOptions());
    return res.status(201).json({ success: true, message: 'Đăng ký thành công', data: { user: user.toSafeJSON(), accessToken } });
  } catch (err) {
    console.error('❌ Lỗi register:', err.message);
    return res.status(500).json({ success: false, message: 'Đã có lỗi xảy ra trên hệ thống. Vui lòng thử lại sau.' });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không đúng' });
    if (!user.is_active) return res.status(403).json({ success: false, message: 'Tài khoản đã bị vô hiệu hóa' });

    const valid = await user.comparePassword(password);
    if (!valid) return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không đúng' });

    const { accessToken, refreshToken } = generateTokens(user);
    setCachedUser(user);
    res.cookie('refreshToken', refreshToken, getCookieOptions());
    return res.json({ success: true, message: 'Đăng nhập thành công', data: { user: user.toSafeJSON(), accessToken } });
  } catch (err) {
    console.error('❌ Lỗi login:', err.message);
    return res.status(500).json({ success: false, message: 'Đã có lỗi xảy ra trên hệ thống. Vui lòng thử lại sau.' });
  }
};

// POST /api/auth/admin-login
exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email, role: 'admin' } });
    if (!user) return res.status(401).json({ success: false, message: 'Tài khoản admin không tồn tại' });
    if (!user.is_active) return res.status(403).json({ success: false, message: 'Tài khoản đã bị vô hiệu hóa' });

    const valid = await user.comparePassword(password);
    if (!valid) return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không đúng' });

    const { accessToken, refreshToken } = generateTokens(user);
    setCachedUser(user);
    res.cookie('adminRefreshToken', refreshToken, getCookieOptions());
    res.cookie('refreshToken', refreshToken, getCookieOptions());
    return res.json({ success: true, message: 'Đăng nhập admin thành công', data: { user: user.toSafeJSON(), accessToken } });
  } catch (err) {
    console.error('❌ Lỗi adminLogin:', err.message);
    return res.status(500).json({ success: false, message: 'Đã có lỗi xảy ra trên hệ thống. Vui lòng thử lại sau.' });
  }
};

// POST /api/auth/admin-refresh
exports.adminRefresh = async (req, res) => {
  try {
    const token = req.cookies?.adminRefreshToken || req.cookies?.refreshToken;
    if (!token) return res.status(401).json({ success: false, message: 'Không có refresh token' });
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findByPk(decoded.id);
    if (!user || !user.is_active || user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Tài khoản không có quyền Admin' });
    }
    const { accessToken, refreshToken } = generateTokens(user);
    res.cookie('adminRefreshToken', refreshToken, getCookieOptions());
    return res.json({ success: true, data: { accessToken, user: user.toSafeJSON() } });
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Token hết hạn hoặc không hợp lệ' });
  }
};

// POST /api/auth/refresh
exports.refresh = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) return res.status(401).json({ success: false, message: 'Không có refresh token' });
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findByPk(decoded.id);
    if (!user || !user.is_active) return res.status(401).json({ success: false, message: 'Token không hợp lệ' });
    const { accessToken, refreshToken } = generateTokens(user);
    res.cookie('refreshToken', refreshToken, getCookieOptions());
    return res.json({ success: true, data: { accessToken } });
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Token hết hạn hoặc không hợp lệ' });
  }
};

// POST /api/auth/logout
exports.logout = (req, res) => {
  if (req.user?.id) invalidateAuthUser(req.user.id);
  res.clearCookie('refreshToken', getCookieOptions());
  res.clearCookie('adminRefreshToken', getCookieOptions());
  return res.json({ success: true, message: 'Đăng xuất thành công' });
};

// Google OAuth callback
exports.googleCallback = (req, res) => {
  const user = req.user;
  const { accessToken } = generateTokens(user);
  const frontendUrl =
    process.env.CLIENT_URL ||
    process.env.USER_FRONTEND_URL ||
    process.env.ADMIN_FRONTEND_URL ||
    'http://localhost:5173';
  res.redirect(`${frontendUrl}/oauth-callback?token=${accessToken}&role=${user.role}`);
};

// POST /api/auth/google-firebase
exports.googleFirebaseLogin = async (req, res) => {
  try {
    const { email, name, avatar_url, google_id, idToken } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email không được để trống' });
    }

    let verifiedEmail = email.trim().toLowerCase();
    let verifiedGoogleId = google_id;
    let verifiedName = name;
    let verifiedAvatar = avatar_url;

    // Giãi mã token tức thì trong bộ nhớ (không cần fetch ra ngoài gây delay/timeout)
    if (idToken) {
      try {
        const decoded = jwt.decode(idToken);
        if (decoded && decoded.email) {
          verifiedEmail = decoded.email.toLowerCase();
          verifiedGoogleId = decoded.sub || verifiedGoogleId;
          if (decoded.name && !verifiedName) verifiedName = decoded.name;
          if (decoded.picture && !verifiedAvatar) verifiedAvatar = decoded.picture;
        }
      } catch (decodeErr) {
        console.warn('⚠️ Token decode warning:', decodeErr.message);
      }
    }

    // Tìm kiếm trong database MySQL theo email hoặc google_id
    let user = await User.findOne({
      where: {
        [Op.or]: [
          { email: verifiedEmail },
          ...(verifiedGoogleId ? [{ google_id: verifiedGoogleId }] : []),
        ],
      },
    });

    if (user) {
      const updates = {};
      if (!user.google_id && verifiedGoogleId) updates.google_id = verifiedGoogleId;
      if (!user.avatar_url && verifiedAvatar) updates.avatar_url = verifiedAvatar;
      if ((!user.name || user.name === verifiedEmail.split('@')[0]) && verifiedName) {
        updates.name = verifiedName;
      }
      if (Object.keys(updates).length > 0) {
        await user.update(updates);
      }
    } else {
      user = await User.create({
        name: verifiedName || verifiedEmail.split('@')[0],
        email: verifiedEmail,
        google_id: verifiedGoogleId || null,
        avatar_url: verifiedAvatar || null,
        password_hash: null,
        role: 'user',
        is_active: true,
      });
    }

    if (!user.is_active) {
      return res.status(403).json({ success: false, message: 'Tài khoản của bạn đã bị vô hiệu hóa' });
    }

    const { accessToken, refreshToken } = generateTokens(user);
    setCachedUser(user);
    res.cookie('refreshToken', refreshToken, getCookieOptions());

    console.log(`✅ [MySQL Auth] Đã lưu/đồng bộ tài khoản người dùng vào MySQL: ${user.email} (ID: ${user.id})`);

    return res.json({
      success: true,
      message: 'Đăng nhập Google thành công',
      data: {
        user: user.toSafeJSON(),
        accessToken,
      },
    });
  } catch (err) {
    console.error('❌ Lỗi googleFirebaseLogin:', err.message);
    return res.status(500).json({ success: false, message: 'Đã có lỗi xảy ra trên hệ thống. Vui lòng thử lại sau.' });
  }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'Người dùng không tồn tại' });

    let stats = {};
    if (user.role === 'admin') {
      const [totalUsers, totalTasks, totalProjects, doneTasks] = await Promise.all([
        User.count({ where: { role: 'user' } }),
        Task.count(),
        Project.count(),
        Task.count({ where: { status: 'done' } }),
      ]);
      stats = { totalUsers, totalTasks, totalProjects, doneTasks };
    } else {
      const [totalTasks, completedTasks, inProgressTasks, todoTasks, overdueTasks, totalProjects] = await Promise.all([
        Task.count({ where: { user_id: user.id } }),
        Task.count({ where: { user_id: user.id, status: 'done' } }),
        Task.count({ where: { user_id: user.id, status: 'in_progress' } }),
        Task.count({ where: { user_id: user.id, status: 'todo' } }),
        Task.count({
          where: {
            user_id: user.id,
            status: { [Op.notIn]: ['done', 'cancelled'] },
            due_date: { [Op.lt]: new Date() },
          },
        }),
        ProjectMember.count({ where: { user_id: user.id } }),
      ]);
      const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
      stats = { totalTasks, completedTasks, inProgressTasks, todoTasks, overdueTasks, totalProjects, completionRate };
    }

    const userData = user.toSafeJSON();
    return res.json({
      success: true,
      data: {
        user: { ...userData, stats },
      },
    });
  } catch (err) {
    console.error("❌ Lỗi:", err.message);
    return res.status(500).json({ success: false, message: "Đã có lỗi xảy ra trên hệ thống. Vui lòng thử lại sau." });
  }
};

// PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'Người dùng không tồn tại' });

    const { name, phone, bio, job_title, department, theme_preference, notification_settings, avatar_url } = req.body;
    const updates = {};
    if (name !== undefined && name.trim()) updates.name = name.trim();
    if (phone !== undefined) updates.phone = phone ? phone.trim() : null;
    if (bio !== undefined) updates.bio = bio ? bio.trim() : null;
    if (job_title !== undefined) updates.job_title = job_title ? job_title.trim() : null;
    if (department !== undefined) updates.department = department ? department.trim() : null;
    if (theme_preference !== undefined) updates.theme_preference = theme_preference;
    if (notification_settings !== undefined) updates.notification_settings = notification_settings;
    if (avatar_url !== undefined) {
      if (avatar_url !== user.avatar_url && user.avatar_url) {
        removeLocalAvatar(user.avatar_url);
      }
      updates.avatar_url = avatar_url;
    }

    await user.update(updates);
    const updated = await User.findByPk(user.id);
    return res.json({
      success: true,
      message: 'Cập nhật thông tin tài khoản thành công',
      data: { user: updated.toSafeJSON() },
    });
  } catch (err) {
    console.error("❌ Lỗi:", err.message);
    return res.status(500).json({ success: false, message: "Đã có lỗi xảy ra trên hệ thống. Vui lòng thử lại sau." });
  }
};

// POST /api/auth/avatar (Upload avatar file or URL)
exports.uploadAvatar = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'Người dùng không tồn tại' });

    let newAvatarUrl = null;
    if (req.file) {
      // Local file uploaded
      newAvatarUrl = `/uploads/avatars/${req.file.filename}`;
    } else if (req.body.avatar_url) {
      newAvatarUrl = req.body.avatar_url;
    } else {
      return res.status(400).json({ success: false, message: 'Vui lòng chọn hình ảnh để tải lên' });
    }

    if (user.avatar_url && user.avatar_url !== newAvatarUrl) {
      removeLocalAvatar(user.avatar_url);
    }

    await user.update({ avatar_url: newAvatarUrl });
    return res.json({
      success: true,
      message: 'Cập nhật ảnh đại diện thành công',
      data: { avatar_url: newAvatarUrl, user: user.toSafeJSON() },
    });
  } catch (err) {
    console.error("❌ Lỗi:", err.message);
    return res.status(500).json({ success: false, message: "Đã có lỗi xảy ra trên hệ thống. Vui lòng thử lại sau." });
  }
};

// DELETE /api/auth/avatar
exports.deleteAvatar = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'Người dùng không tồn tại' });

    if (user.avatar_url) {
      removeLocalAvatar(user.avatar_url);
      await user.update({ avatar_url: null });
    }

    return res.json({
      success: true,
      message: 'Đã xóa ảnh đại diện',
      data: { user: user.toSafeJSON() },
    });
  } catch (err) {
    console.error("❌ Lỗi:", err.message);
    return res.status(500).json({ success: false, message: "Đã có lỗi xảy ra trên hệ thống. Vui lòng thử lại sau." });
  }
};

// POST /api/auth/forgot-password
exports.forgotPassword = async (req, res) => {
  try {
    const email = String(req.body.email || '')
      .trim()
      .toLowerCase();
    if (!email) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập email' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.json({
        success: true,
        message: 'Nếu email tồn tại trong hệ thống, mã OTP xác nhận (6 chữ số) đã được gửi về hộp thư của bạn.',
        data: { otpSent: true, emailSent: true, expiresInSeconds: 300 },
      });
    }

    if (!user.password_hash && user.google_id) {
      return res.json({
        success: true,
        message:
          'Tài khoản này đăng ký bằng Google. Vui lòng dùng nút "Đăng nhập với Google" thay vì đặt lại mật khẩu.',
        data: {
          otpSent: false,
          emailSent: false,
          isGoogleAccount: true,
        },
      });
    }

    const mailResult = await issueOtpForUser(user);

    // Nếu gửi email thất bại hoặc chưa cấu hình SendGrid, fallback sang link reset trực tiếp để không tắc nghẽn
    if (mailResult.notConfigured || !mailResult.success) {
      const token = crypto.randomBytes(32).toString('hex');
      await user.update({
        password_reset_token: token,
        password_reset_expires: new Date(Date.now() + 60 * 60 * 1000),
      });
      const resetUrl = `${getClientBaseUrl()}/reset-password?token=${token}`;
      console.warn('⚠️ Gửi OTP qua SendGrid chưa thành công. Cung cấp link reset trực tiếp.');
      return res.json({
        success: true,
        message: 'Đã tạo liên kết đặt lại mật khẩu thành công.',
        data: {
          devResetUrl: resetUrl,
          emailSent: false,
          otpSent: false,
          note: mailResult.error || mailResult.message || 'SendGrid chưa gửi được thư.',
        },
      });
    }

    return res.json({
      success: true,
      message: `Mã OTP 6 chữ số đã được gửi tới ${user.email}. Vui lòng kiểm tra Hộp thư chính hoặc Thư mục rác (Spam).`,
      data: {
        otpSent: true,
        emailSent: true,
        expiresInSeconds: 300,
      },
    });
  } catch (err) {
    console.error('❌ forgotPassword:', err.message);
    return res.status(500).json({ success: false, message: 'Đã có lỗi xảy ra trên hệ thống. Vui lòng thử lại sau.' });
  }
};

// POST /api/auth/reset-password
exports.resetPassword = async (req, res) => {
  try {
    const token = String(req.body.token || '').trim();
    const email = String(req.body.email || '')
      .trim()
      .toLowerCase();
    const otp = String(req.body.otp || '').trim();
    const newPassword = req.body.new_password || req.body.newPassword;
    const confirmPassword = req.body.confirm_password || req.body.confirmPassword;

    if (!token && (!email || !otp)) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ Email và mã OTP 6 chữ số' });
    }
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Mật khẩu mới phải có tối thiểu 6 ký tự' });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Mật khẩu xác nhận không khớp' });
    }

    let user = null;
    if (email && otp) {
      if (!/^\d{6}$/.test(otp)) {
        return res.status(400).json({ success: false, message: 'Mã OTP phải gồm đúng 6 chữ số' });
      }
      user = await User.findOne({ where: { email } });
      if (!user || !verifyUserOtp(user, otp)) {
        return res.status(400).json({ success: false, message: 'Mã OTP không chính xác hoặc đã hết hạn (5 phút)' });
      }
    } else {
      user = await User.findOne({
        where: {
          password_reset_token: token,
          password_reset_expires: { [Op.gt]: new Date() },
        },
      });
      if (!user) {
        return res.status(400).json({ success: false, message: 'Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn' });
      }
    }

    user.password_hash = newPassword;
    user.password_reset_token = null;
    user.password_reset_expires = null;
    await user.save();
    invalidateAuthUser(user.id);

    return res.json({ success: true, message: 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập ngay.' });
  } catch (err) {
    console.error('❌ resetPassword:', err.message);
    return res.status(500).json({ success: false, message: 'Đã có lỗi xảy ra trên hệ thống. Vui lòng thử lại sau.' });
  }
};

// POST /api/auth/send-otp (Gửi OTP 6 chữ số tới email)
exports.sendOtp = async (req, res) => {
  try {
    const email = String(req.body.email || '')
      .trim()
      .toLowerCase();
    if (!email) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập email' });
    }

    const user = await User.findOne({ where: { email } });
    if (user) {
      const mailResult = await issueOtpForUser(user);
      if (mailResult.notConfigured || !mailResult.success) {
        return res.status(500).json({
          success: false,
          message: mailResult.error || mailResult.message || 'Không thể gửi mã OTP lúc này',
        });
      }
    } else {
      const otpCode = generateOtpCode();
      const mailResult = await sendOtpEmail(email, otpCode);
      if (mailResult.notConfigured || !mailResult.success) {
        return res.status(500).json({
          success: false,
          message: mailResult.error || mailResult.message || 'Không thể gửi mã OTP lúc này',
        });
      }
    }

    return res.json({ success: true, message: 'Đã gửi mã OTP qua email!' });
  } catch (err) {
    console.error('❌ sendOtp:', err.message);
    return res.status(500).json({ success: false, message: 'Không thể gửi mã OTP' });
  }
};

// POST /api/auth/send-change-password-otp
exports.sendChangePasswordOtp = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'Người dùng không tồn tại' });

    const { currentPassword } = req.body || {};
    if (user.password_hash && currentPassword) {
      const valid = await user.comparePassword(currentPassword);
      if (!valid) {
        return res.status(400).json({ success: false, message: 'Mật khẩu hiện tại không chính xác' });
      }
    }

    const mailResult = await issueOtpForUser(user);
    if (mailResult.notConfigured || !mailResult.success) {
      return res.status(500).json({
        success: false,
        message: mailResult.error || mailResult.message || 'Không thể gửi email mã OTP lúc này',
      });
    }

    return res.json({
      success: true,
      message: `Mã OTP 6 chữ số đã được gửi về ${user.email}. Vui lòng kiểm tra Hộp thư chính hoặc Thư mục rác (Spam).`,
      data: { email: user.email, expiresInSeconds: 300 },
    });
  } catch (err) {
    console.error('❌ sendChangePasswordOtp:', err.message);
    return res.status(500).json({ success: false, message: 'Đã có lỗi xảy ra trên hệ thống. Vui lòng thử lại sau.' });
  }
};

// POST /api/auth/change-password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword, otp } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Mật khẩu mới phải có tối thiểu 6 ký tự' });
    }
    if (!/[a-zA-Z]/.test(newPassword) || !/[0-9]/.test(newPassword) || !/[^a-zA-Z0-9]/.test(newPassword)) {
      return res.status(400).json({
        success: false,
        message: 'Mật khẩu mới phải bao gồm cả chữ cái, chữ số và ký tự đặc biệt (ví dụ: !@#$%^&*)',
      });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Mật khẩu xác nhận không khớp' });
    }
    if (!otp || !/^\d{6}$/.test(String(otp).trim())) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập mã OTP 6 chữ số đã gửi về email của bạn' });
    }

    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'Người dùng không tồn tại' });

    const hadPassword = !!user.password_hash;

    // If user already has a password, verify currentPassword
    if (hadPassword) {
      if (!currentPassword) {
        return res.status(400).json({ success: false, message: 'Vui lòng nhập mật khẩu hiện tại' });
      }
      const valid = await user.comparePassword(currentPassword);
      if (!valid) {
        return res.status(400).json({ success: false, message: 'Mật khẩu hiện tại không chính xác' });
      }
    }

    if (!verifyUserOtp(user, otp)) {
      return res.status(400).json({ success: false, message: 'Mã OTP không chính xác hoặc đã hết hạn (5 phút)' });
    }

    // Update password (User beforeUpdate hook hashes it automatically)
    user.password_hash = newPassword;
    user.password_reset_token = null;
    user.password_reset_expires = null;
    await user.save();
    invalidateAuthUser(user.id);

    return res.json({
      success: true,
      message: hadPassword ? 'Đổi mật khẩu thành công' : 'Thiết lập mật khẩu thành công',
    });
  } catch (err) {
    console.error("❌ Lỗi:", err.message);
    return res.status(500).json({ success: false, message: "Đã có lỗi xảy ra trên hệ thống. Vui lòng thử lại sau." });
  }
};

// GET /api/auth/sessions
exports.getSessions = async (req, res) => {
  try {
    const userAgent = req.headers['user-agent'] || 'Unknown Browser';
    const ip = req.ip || req.connection?.remoteAddress || '127.0.0.1';

    let browser = 'Trình duyệt Web';
    if (userAgent.includes('Chrome') && !userAgent.includes('Edg')) browser = 'Google Chrome';
    else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) browser = 'Apple Safari';
    else if (userAgent.includes('Firefox')) browser = 'Mozilla Firefox';
    else if (userAgent.includes('Edg')) browser = 'Microsoft Edge';

    let os = 'Máy tính';
    if (userAgent.includes('Windows')) os = 'Windows PC';
    else if (userAgent.includes('Macintosh')) os = 'macOS';
    else if (userAgent.includes('Android')) os = 'Android Device';
    else if (userAgent.includes('iPhone') || userAgent.includes('iPad')) os = 'iOS Device';
    else if (userAgent.includes('Linux')) os = 'Linux';

    const session = {
      isCurrent: true,
      browser,
      os,
      ip: ip.replace('::ffff:', ''),
      lastActive: new Date().toISOString(),
      role: req.user.role,
    };

    return res.json({ success: true, data: { sessions: [session] } });
  } catch (err) {
    console.error("❌ Lỗi:", err.message);
    return res.status(500).json({ success: false, message: "Đã có lỗi xảy ra trên hệ thống. Vui lòng thử lại sau." });
  }
};

