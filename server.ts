import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import nodemailer from "nodemailer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Shared Gemini client
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // AI Generation Proxy
  app.post("/api/ai/generate", async (req, res) => {
    try {
      const { prompt, model: modelName = "gemini-3.5-flash", responseMimeType, responseSchema } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        console.error("Missing GEMINI_API_KEY in environment.");
        return res.status(500).json({ error: "Configuration API manquante. Veuillez ajouter GEMINI_API_KEY dans les secrets du projet." });
      }

      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: responseMimeType === "application/json" ? "application/json" : "text/plain",
          responseSchema: responseSchema // Pass schema if provided
        }
      });
      
      const text = response.text;
      
      if (!text) throw new Error("Aucun contenu généré par l'IA.");

      res.json({ text });
    } catch (error: any) {
      console.error("AI Server Error:", error);
      
      let status = 500;
      let message = "Erreur de service IA.";

      if (error.message?.includes("429") || error.message?.includes("quota") || error.message?.includes("RESOURCE_EXHAUSTED")) {
        status = 429;
        message = "Quota dépassé (Spark plan). Veuillez patienter une minute.";
      } else if (error.message?.includes("API key not valid") || error.message?.includes("401") || error.message?.includes("403") || error.message?.includes("PERMISSION_DENIED")) {
        status = 401;
        message = "Problème d'authentification IA (Clé invalide). Vérifiez l'onglet Secrets.";
      } else if (error.message?.includes("404")) {
        status = 404;
        message = "Modèle IA non disponible ou introuvable.";
      }
      
      res.status(status).json({ error: message, details: error.message });
    }
  });

  // Email Notification for Connections
  app.post("/api/notify-login", async (req, res) => {
    try {
      const { email, name, photoUrl } = req.body;
      if (!email) {
        return res.status(400).json({ error: "L'adresse email est requise." });
      }

      console.log(`[AUTH] Connexion détectée pour: ${name} (${email})`);

      const smtpHost = process.env.SMTP_HOST || "";
      const smtpPort = parseInt(process.env.SMTP_PORT || "587");
      const smtpUser = process.env.SMTP_USER || "";
      const smtpPass = process.env.SMTP_PASS || "";
      const smtpSecure = process.env.SMTP_SECURE === "true";

      const subject = `🟢 Connexion sur PharmaLearn : ${name}`;
      const timestamp = new Date().toLocaleString("fr-FR", { timeZone: "UTC" });
      const htmlContent = `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 12px; background-color: #ffffff;">
          <div style="text-align: center; margin-bottom: 24px;">
            <div style="display: inline-block; padding: 12px 20px; background-color: #030712; border-radius: 12px; color: #ffffff; font-weight: bold; font-size: 20px; letter-spacing: -0.5px;">
              PharmaLearn
            </div>
          </div>
          <div style="border-left: 4px solid #10b981; padding-left: 16px; margin-bottom: 24px;">
            <p style="margin: 0; font-size: 11px; text-transform: uppercase; color: #10b981; font-weight: 800; letter-spacing: 0.1em;">Notification de Sécurité</p>
            <h2 style="margin: 4px 0 0 0; color: #111827; font-size: 20px; font-weight: bold;">Nouveau médecin/étudiant connecté !</h2>
          </div>
          <p style="color: #4b5563; font-size: 14px; line-height: 1.6;">
            Bonjour christianhimbazwa@gmail.com,
          </p>
          <p style="color: #4b5563; font-size: 14px; line-height: 1.6;">
            Un utilisateur vient de s'authentifier sur votre application académique <strong>PharmaLearn</strong> avec succès :
          </p>
          <div style="background-color: #f9fafb; border: 1px solid #f3f4f6; border-radius: 12px; padding: 16px; margin: 20px 0;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="width: 60px; padding: 4px 0; vertical-align: middle;">
                  ${photoUrl ? `<img src="${photoUrl}" alt="${name}" style="width: 48px; height: 48px; border-radius: 10px; border: 1px solid #e5e7eb;" />` : `<div style="width: 48px; height: 48px; border-radius: 10px; background-color: #10b981; color: #ffffff; text-align: center; line-height: 48px; font-weight: bold; font-size: 18px;">${name.slice(0, 2).toUpperCase()}</div>`}
                </td>
                <td style="padding: 4px 0 4px 12px; vertical-align: middle;">
                  <strong style="color: #111827; font-size: 15px; display: block;">${name}</strong>
                  <span style="color: #6b7280; font-size: 12px; font-family: monospace;">${email}</span>
                </td>
              </tr>
              <tr>
                <td colspan="2" style="padding-top: 12px; border-top: 1px solid #f3f4f6; margin-top: 12px;">
                  <span style="color: #4b5563; font-size: 12px;"><strong>Date de l'événement :</strong> ${timestamp} UTC</span>
                </td>
              </tr>
            </table>
          </div>
          <div style="text-align: center; margin-top: 30px; font-size: 11px; color: #9ca3af; border-top: 1px solid #f3f4f6; padding-top: 15px; line-height: 1.5;">
            Cet email est généré en temps réel par le serveur de production PharmaLearn.<br/>
            Pour de réelles notifications par email, configurez vos variables <code>SMTP_HOST</code>, <code>SMTP_USER</code> et <code>SMTP_PASS</code>.
          </div>
        </div>
      `;

      if (smtpHost && smtpUser && smtpPass) {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpSecure,
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
          tls: {
            rejectUnauthorized: false
          }
        });

        await transporter.sendMail({
          from: `"Alerte PharmaLearn" <${smtpUser}>`,
          to: "christianhimbazwa@gmail.com",
          subject: subject,
          html: htmlContent,
        });

        console.log(`[SMTP] Notification d'accès envoyée à christianhimbazwa@gmail.com pour ${email}`);
        return res.json({ success: true, method: "smtp" });
      } else {
        console.warn(`[SMTP Non Configuré] Email capturé en console pour christianhimbazwa@gmail.com:
        ----------
        Sujet: ${subject}
        Utilisateur: ${name} (${email})
        ----------`);
        return res.json({ 
          success: true, 
          method: "stdout_preview", 
          message: "Alerte de connexion journalisée. Configurez les secrets SMTP pour recevoir ce message par email !" 
        });
      }
    } catch (error: any) {
      console.error("Error sending login notification email: ", error);
      res.status(500).json({ error: "Erreur lors du traitement de l'alerte mail.", details: error.message });
    }
  });

  // API to Send Academic Notification / Broadcast alert
  app.post("/api/send-academic-notification", async (req, res) => {
    try {
      const { type, title, content, courseTitle, courseId, sendEmail } = req.body;
      
      if (!type || !title || !content) {
        return res.status(400).json({ error: "Les champs type, title et content sont requis." });
      }

      console.log(`[NOTIF] Envoi d'une alerte académique: [${type}] ${title}`);

      const smtpHost = process.env.SMTP_HOST || "";
      const smtpPort = parseInt(process.env.SMTP_PORT || "587");
      const smtpUser = process.env.SMTP_USER || "";
      const smtpPass = process.env.SMTP_PASS || "";
      const smtpSecure = process.env.SMTP_SECURE === "true";

      const typeLabels: Record<string, { label: string; icon: string; color: string }> = {
        revision_reminder: { label: "Rappel de révision", icon: "⏰", color: "#f59e0b" },
        new_course: { label: "Nouveau cours disponible", icon: "📘", color: "#2563eb" },
        new_quiz: { label: "Nouveau quiz d'évaluation", icon: "✍️", color: "#10b981" },
        administrative: { label: "Message administratif", icon: "📢", color: "#ef4444" },
      };

      const meta = typeLabels[type] || { label: "Annonce PharmaLearn", icon: "📢", color: "#6b7280" };
      const timestamp = new Date().toLocaleString("fr-FR", { timeZone: "UTC" });

      const subject = `${meta.icon} [PharmaLearn] ${meta.label} : ${title}`;
      const htmlContent = `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 25px; border: 1px solid #e5e7eb; border-radius: 16px; background-color: #ffffff;">
          <div style="text-align: center; margin-bottom: 24px;">
            <div style="display: inline-block; padding: 12px 24px; background-color: #030712; border-radius: 14px; color: #ffffff; font-weight: bold; font-size: 22px; letter-spacing: -0.5px;">
              PharmaLearn
            </div>
          </div>
          <div style="border-left: 5px solid ${meta.color}; padding-left: 20px; margin-bottom: 24px;">
            <p style="margin: 0; font-size: 11px; text-transform: uppercase; color: ${meta.color}; font-weight: 800; letter-spacing: 0.15em;">
              Diffusion Académique &bull; ${meta.label}
            </p>
            <h2 style="margin: 6px 0 0 0; color: #111827; font-size: 22px; font-weight: 800; tracking: tight;">
              ${title}
            </h2>
          </div>
          
          <div style="color: #374151; font-size: 15px; line-height: 1.6; background-color: #f9fafb; border: 1px solid #f3f4f6; border-radius: 12px; padding: 20px; margin: 20px 0;">
            <p style="margin-top: 0; font-weight: bold; color: #111827;">Message de l'Administration :</p>
            <div style="white-space: pre-wrap;">${content}</div>
            
            ${courseTitle ? `
            <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #e5e7eb;">
              <span style="font-size: 12px; font-weight: bold; color: #4b5563;">Module concerné :</span>
              <div style="margin-top: 4px; font-size: 13px; font-weight: 800; color: #0f172a;">${courseTitle}</div>
            </div>
            ` : ""}
          </div>

          <div style="text-align: center; margin: 30px 0 15px 0;">
            <a href="https://pharmalearn-medecine.web.app/notifications" style="display: inline-block; padding: 12px 24px; background-color: #030712; color: #ffffff; font-weight: 800; font-size: 13px; border-radius: 12px; text-decoration: none; text-transform: uppercase; letter-spacing: 0.05em; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
              Ouvrir mes notifications PharmaLearn
            </a>
          </div>

          <div style="text-align: center; margin-top: 30px; font-size: 11px; color: #9ca3af; border-top: 1px solid #f3f4f6; padding-top: 15px; line-height: 1.5;">
            Cet email a été diffusé à toute l'académie PharmaLearn par l'administrateur principal.<br/>
            Événement enregistré le <strong>${timestamp} UTC</strong>.<br/>
            Pour de réelles notifications par email, configurez vos variables <code>SMTP_HOST</code>, <code>SMTP_USER</code> et <code>SMTP_PASS</code>.
          </div>
        </div>
      `;

      if (sendEmail && smtpHost && smtpUser && smtpPass) {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpSecure,
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
          tls: {
            rejectUnauthorized: false
          }
        });

        // Send to the admin for checking, and potentially we can log delivery
        await transporter.sendMail({
          from: `"Diffusion PharmaLearn" <${smtpUser}>`,
          to: "christianhimbazwa@gmail.com",
          subject: subject,
          html: htmlContent,
        });

        console.log(`[SMTP Broadcast] Notification envoyée à christianhimbazwa@gmail.com`);
        return res.json({ success: true, method: "smtp", note: "Email envoyé à christianhimbazwa@gmail.com" });
      } else if (sendEmail) {
        console.warn(`[SMTP Non Configuré] Email de diffusion capturé en console pour christianhimbazwa@gmail.com:
        ----------
        Sujet: ${subject}
        Message: ${content}
        ----------`);
        return res.json({ 
          success: true, 
          method: "console", 
          note: "Alerte de diffusion enregistrée en console (SMTP non configuré)." 
        });
      } else {
        return res.json({ success: true, method: "database_only", note: "Diffusion enregistrée dans PharmaLearn." });
      }
    } catch (error: any) {
      console.error("Error sending academic broadcast notification: ", error);
      res.status(500).json({ error: "Erreur lors de la diffusion de l'alerte académique.", details: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
