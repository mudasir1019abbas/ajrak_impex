import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.hostinger.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export async function send(to, subject, message) {
  return await transporter.sendMail({
    from: `"Ajrak Impex" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    text: message,
  });
}
