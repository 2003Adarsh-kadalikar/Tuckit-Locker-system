package com.tuckit.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Async
    public void sendOtpEmail(String toEmail, String otp, String lockerCode, String userName) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("🔐 Tuckit OTP — " + lockerCode);

            String html = """
                <div style="font-family:Inter,sans-serif;max-width:520px;margin:0 auto;
                            background:#f0f4ff;border-radius:16px;overflow:hidden;">
                  <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:32px;text-align:center;">
                    <h1 style="color:#fff;margin:0;font-size:1.8rem;">🔐 Tuckit</h1>
                    <p style="color:rgba(255,255,255,0.8);margin:8px 0 0;">Smart Locker System</p>
                  </div>
                  <div style="padding:32px;background:#fff;">
                    <p style="color:#374151;font-size:1rem;">Hi <strong>%s</strong>,</p>
                    <p style="color:#6b7280;">Your one-time password to open locker <strong>%s</strong>:</p>
                    <div style="background:#f0f4ff;border:2px dashed #6366f1;border-radius:12px;
                                padding:24px;text-align:center;margin:24px 0;">
                      <span style="font-size:2.5rem;font-weight:900;letter-spacing:0.4em;
                                   color:#6366f1;font-family:monospace;">%s</span>
                    </div>
                    <p style="color:#ef4444;font-size:0.85rem;">⏰ This OTP expires in <strong>5 minutes</strong>.</p>
                    <p style="color:#9ca3af;font-size:0.8rem;">Do not share this OTP with anyone.</p>
                  </div>
                  <div style="background:#f9fafb;padding:16px;text-align:center;">
                    <p style="color:#9ca3af;font-size:0.75rem;margin:0;">© 2026 Tuckit Smart Lockers</p>
                  </div>
                </div>
                """.formatted(userName, lockerCode, otp);

            helper.setText(html, true);
            mailSender.send(message);
            log.info("✅ OTP email sent to {} for locker {}", toEmail, lockerCode);

        } catch (Exception e) {
            log.error("❌ Failed to send OTP email to {}: {}", toEmail, e.getMessage());
        }
    }
}
