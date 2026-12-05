import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import Stripe from "stripe";
import nodemailer from "nodemailer";
import PDFDocument from "pdfkit";
import * as dotenv from "dotenv";
import { fileURLToPath } from "url";
dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootPath = process.cwd();
let stripeClient = null;
function getStripe() {
    if (!stripeClient) {
        const key = process.env.STRIPE_SECRET_KEY;
        if (!key) {
            console.warn("STRIPE_SECRET_KEY is missing. Payments will not work.");
        }
        stripeClient = new Stripe(key || "sk_test_mock_key", {
            apiVersion: "2025-03-31.basil",
        });
    }
    return stripeClient;
}
function getTransporter() {
    const host = (process.env.SMTP_HOST || "").trim();
    const user = (process.env.SMTP_USER || "").trim();
    const pass = (process.env.SMTP_PASS || "").trim();
    const portStr = (process.env.SMTP_PORT || "465").trim();
    const port = parseInt(portStr, 10);
    if (host && user && pass) {
        return nodemailer.createTransport({
            host,
            port,
            secure: port === 465,
            auth: { user, pass },
            tls: { rejectUnauthorized: false }
        });
    }
    return null;
}
function generateInvoicePDFBuffer({ name, to, phone, address, city, postcode, customerId, planName, planPrice, tempPassword = "Welcome2026!", invoiceUrl, }) {
    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument({ margin: 50, size: "A4" });
            const buffers = [];
            doc.on("data", (chunk) => buffers.push(chunk));
            doc.on("end", () => resolve(Buffer.concat(buffers)));
            doc.on("error", (err) => reject(err));
            const fontRegular = "Helvetica";
            const fontBold = "Helvetica-Bold";
            const displayPrice = planPrice.startsWith("£") ? planPrice : `£${planPrice}`;
            const invoiceNumber = `INV-${customerId || "0001"}`;
            // 1. Top Left Title
            doc.fillColor("#000000").fontSize(26).font(fontBold).text("Invoice", 50, 40);
            // Invoice Details Block
            let y = 78;
            doc.fontSize(9.5).font(fontBold).fillColor("#000000");
            doc.text("Invoice number", 50, y, { continued: true, width: 100 });
            doc.font(fontRegular).fillColor("#1e293b").text(`  ${invoiceNumber}`);
            y += 15;
            doc.font(fontBold).fillColor("#000000").text("Date of issue", 50, y, { continued: true, width: 100 });
            const issueDate = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
            doc.font(fontRegular).fillColor("#1e293b").text(`  ${issueDate}`);
            y += 15;
            doc.font(fontBold).fillColor("#000000").text("Date due", 50, y, { continued: true, width: 100 });
            const dueDateObj = new Date();
            dueDateObj.setDate(dueDateObj.getDate() + 7);
            const dueDate = dueDateObj.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
            doc.font(fontRegular).fillColor("#1e293b").text(`  ${dueDate}`);
            // 2. Top Right Logo Badge (Teal rounded rectangle with white heart icon)
            doc.save();
            doc.roundedRect(485, 40, 50, 50, 10).fill("#0d9488");
            // White Heart Icon path inside box
            doc.fillColor("#ffffff");
            doc.path("M 510 72 C 510 72, 494 62, 494 52 C 494 46, 498 42, 504 42 C 507 42, 510 44, 510 44 C 510 44, 513 42, 516 42 C 522 42, 526 46, 526 52 C 526 62, 510 72, 510 72 Z").fill();
            doc.restore();
            // 3. Address Columns (y = 145)
            y = 145;
            // Company Details (Left)
            doc.fillColor("#000000").fontSize(9.5).font(fontBold).text("senioreease (@senioreease)", 50, y);
            doc.font(fontRegular).fontSize(9).fillColor("#334155");
            doc.text("14/2E Docklands Business Centre", 50, y + 14);
            doc.text("10-16 Tiller Road", 50, y + 26);
            doc.text("London, United Kingdom,", 50, y + 38);
            doc.text("E14 8PX", 50, y + 50);
            doc.text("United Kingdom", 50, y + 62);
            doc.text("+44 7367 524129", 50, y + 74);
            doc.text("support@senioreease.com", 50, y + 86);
            // Customer Details (Right: Bill to)
            doc.fillColor("#000000").fontSize(9.5).font(fontBold).text("Bill to", 280, y);
            doc.font(fontRegular).fontSize(9).fillColor("#334155");
            let custY = y + 14;
            doc.text(name || "Valued Customer", 280, custY);
            custY += 12;
            doc.text(to, 280, custY);
            custY += 12;
            if (phone) {
                doc.text(phone, 280, custY);
                custY += 12;
            }
            if (address) {
                doc.text(address, 280, custY);
                custY += 12;
            }
            const cityPostcode = [city, postcode].filter(Boolean).join(", ");
            if (cityPostcode) {
                doc.text(cityPostcode, 280, custY);
                custY += 12;
            }
            // 4. Amount Due Banner
            y = 265;
            doc.fillColor("#000000").fontSize(18).font(fontBold).text(`${displayPrice} due ${dueDate}`, 50, y);
            y += 24;
            if (invoiceUrl) {
                doc.fillColor("#2563eb").fontSize(10).font(fontRegular).text("Pay online", 50, y, { link: invoiceUrl, underline: true });
            }
            else {
                doc.fillColor("#2563eb").fontSize(10).font(fontRegular).text("Pay online", 50, y, { underline: true });
            }
            // 5. Software Profile & Login Message
            y += 24;
            doc.fillColor("#1e293b").fontSize(9.5).font(fontRegular);
            doc.text("Welcome to Senior Ease!", 50, y);
            y += 14;
            doc.text(`Your Unique Customer ID is: ${customerId}.`, 50, y);
            y += 14;
            doc.text(`Your secure temporary password for your account dashboard is: ${tempPassword} (you can change this after logging in).`, 50, y);
            y += 20;
            doc.text("We have provisioned your software profile. Please click the payment link below or pay this invoice online to activate your Senior Ease subscription.", 50, y, { width: 495 });
            y += 32;
            // 6. Items Table Header
            const tableTop = y;
            doc.moveTo(50, tableTop).lineTo(545, tableTop).strokeColor("#000000").lineWidth(0.75).stroke();
            y = tableTop + 8;
            doc.fillColor("#334155").fontSize(8.5).font(fontBold);
            doc.text("Description", 50, y, { width: 310 });
            doc.text("Qty", 370, y, { width: 30, align: "center" });
            doc.text("Unit price", 410, y, { width: 60, align: "right" });
            doc.text("Amount", 480, y, { width: 65, align: "right" });
            y += 14;
            doc.moveTo(50, y).lineTo(545, y).strokeColor("#000000").lineWidth(0.75).stroke();
            y += 10;
            doc.fillColor("#000000").fontSize(8.5).font(fontRegular);
            const itemDesc = `${planName || "Plus"} - Monthly Subscription Coverage (${displayPrice}/mo) (Customer ID: ${customerId})`;
            doc.text(itemDesc, 50, y, { width: 310 });
            doc.text("1", 370, y, { width: 30, align: "center" });
            doc.text(displayPrice, 410, y, { width: 60, align: "right" });
            doc.text(displayPrice, 480, y, { width: 65, align: "right" });
            y += 25;
            doc.moveTo(50, y).lineTo(545, y).strokeColor("#e2e8f0").lineWidth(0.5).stroke();
            // Totals Box (Right Aligned)
            y += 10;
            const totalXLabel = 350;
            const totalXVal = 480;
            // Subtotal
            doc.fontSize(8.5).font(fontRegular).fillColor("#475569").text("Subtotal", totalXLabel, y);
            doc.fillColor("#000000").text(displayPrice, totalXVal, y, { width: 65, align: "right" });
            y += 14;
            doc.moveTo(totalXLabel, y - 2).lineTo(545, y - 2).strokeColor("#f1f5f9").lineWidth(0.5).stroke();
            // Total
            doc.fillColor("#475569").text("Total", totalXLabel, y);
            doc.fillColor("#000000").text(displayPrice, totalXVal, y, { width: 65, align: "right" });
            y += 14;
            doc.moveTo(totalXLabel, y - 2).lineTo(545, y - 2).strokeColor("#f1f5f9").lineWidth(0.5).stroke();
            // Amount due
            doc.fontSize(9).font(fontBold).fillColor("#000000").text("Amount due", totalXLabel, y);
            doc.fontSize(9).font(fontBold).text(displayPrice, totalXVal, y, { width: 65, align: "right" });
            // 7. Footer
            doc.moveTo(50, 715).lineTo(545, 715).strokeColor("#e2e8f0").lineWidth(0.5).stroke();
            doc.fontSize(8).font(fontRegular).fillColor("#64748b");
            doc.text(`Senior Ease Subscription | Support Email: support@senioreease.com | Phone: +44 (0) 330 401 0019 | Customer ID: ${customerId}`, 50, 725, { width: 420 });
            doc.text("Page 1 of 1", 485, 725, { width: 60, align: "right" });
            doc.end();
        }
        catch (err) {
            reject(err);
        }
    });
}
async function sendWelcomeEmail({ to, name, phone, address, city, postcode, customerId, tempPassword, planName, planPrice, invoiceUrl, paymentMethod = 'card', hasFreeTrial = false }) {
    const cleanTo = (to || "").trim();
    if (!cleanTo) {
        console.warn("[SMTP Warning] sendWelcomeEmail called with empty recipient email.");
        return { success: false, error: "Recipient email address is missing or empty." };
    }
    const transporter = getTransporter();
    const smtpUser = (process.env.SMTP_USER || "").trim();
    const from = process.env.SMTP_FROM || `"Senior Ease Support" <${smtpUser || "support@senioreease.com"}>`;
    let baseAppUrl = (process.env.APP_URL || "").trim();
    if (!baseAppUrl || baseAppUrl.includes("ais-dev") || baseAppUrl.includes("asia-southeast1.run.app") || baseAppUrl.includes("ais-pre")) {
        baseAppUrl = "https://senioreease.com";
    }
    const cleanAppUrl = baseAppUrl.replace(/\/$/, "");
    const loginUrl = `${cleanAppUrl}/account`;
    const displayPrice = planPrice.startsWith("£") ? planPrice : `£${planPrice}`;
    const isBacs = paymentMethod === 'bacs';
    const textContent = `
Dear ${name},

Thank you for registering with Senior Ease! Your customer profile has been created and your official PDF Invoice (${displayPrice}/month) is attached to this email along with your Stripe payment link.

${isBacs ? `🏦 UK BACS DIRECT DEBIT PAYMENT & ACTIVATION TIMELINE
----------------------------------------
Setting up a BACS Direct Debit mandate does NOT collect money from your bank account immediately.
Once you complete the Stripe invoice/mandate, your first ${displayPrice} monthly payment is initiated; Stripe Bacs payments take approximately 7 business days to confirm for a new mandate (around 4 business days with an existing mandate). Your membership activates once payment confirmation completes, and you will always receive advance notice (~3 working days prior) before collections. You may cancel anytime via your My Account dashboard, email, or phone (effective at the end of your paid billing period).
` : ''}
🔑 YOUR LOGIN CREDENTIALS
----------------------------------------
Unique Customer ID: ${customerId}
Temporary Password: ${tempPassword}

Use your Unique Customer ID and Temporary Password to sign in at our account dashboard:
${loginUrl}

📋 SUBSCRIPTION PLAN SUMMARY
----------------------------------------
Plan Selected: ${planName}
Monthly Rate: ${displayPrice}/month
Payment Method: ${isBacs ? 'UK BACS Direct Debit (via Stripe Invoice)' : 'Credit / Debit Card (via Stripe Invoice)'}
Invoice Amount (Due within 7 Days): ${displayPrice}
Invoice Attachment: SeniorEase_Invoice_${customerId}.pdf

${isBacs ? `The Direct Debit Guarantee:
This Guarantee is offered by all banks and building societies that accept instructions to pay Direct Debits. If an error is made in the payment of your Direct Debit, you are entitled to a full and immediate refund.
` : ''}
If you have any questions or require guidance, our UK support team is here to help (Monday to Friday, 9:00 AM – 5:30 PM UK Time).
Email: ${smtpUser || 'support@senioreease.com'}
Phone: +44 (0) 330 401 0019

Senior Ease Digital Ltd
14/2E Docklands Business Centre, 10-16 Tiller Road, London, E14 8PX
`.trim();
    const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1e293b; line-height: 1.6; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff;">
      <div style="text-align: center; padding-bottom: 20px; border-bottom: 2px solid #0d9488;">
        <h1 style="color: #0d9488; margin: 0; font-size: 26px; font-weight: bold;">Senior Ease</h1>
        <p style="color: #64748b; margin: 6px 0 0 0; font-size: 14px;">Official Welcome & Account Credentials</p>
      </div>

      <div style="padding: 24px 0;">
        <p style="font-size: 16px;">Dear <strong>${name}</strong>,</p>
        <p>Thank you for registering with <strong>Senior Ease</strong>! Your customer profile has been created and your official PDF Invoice (<strong>${displayPrice}/month</strong>) is attached to this email along with your Stripe payment link.</p>

        ${isBacs ? `
          <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; padding: 18px; border-radius: 12px; margin: 20px 0;">
            <div style="display: inline-block; background-color: #059669; color: #ffffff; font-size: 11px; font-weight: bold; text-transform: uppercase; padding: 2px 8px; border-radius: 4px; margin-bottom: 8px;">
              🏦 UK BACS Direct Debit (Stripe)
            </div>
            <h3 style="margin: 0 0 8px 0; color: #065f46; font-size: 16px; font-weight: bold;">Mandate Setup & Payment Clearing Timeline</h3>
            <p style="margin: 0; font-size: 13px; color: #047857; line-height: 1.5;">
              Setting up a BACS Direct Debit mandate does <strong>not</strong> debit money immediately. Once you authorise your Stripe invoice (${displayPrice}), Stripe Bacs takes approximately <strong>7 business days</strong> to confirm with a new mandate (or ~4 business days with an existing mandate). Your membership activates upon confirmation, and you may cancel anytime via your My Account dashboard, email, or phone.
            </p>
          </div>
        ` : ''}

        <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; padding: 18px; border-radius: 12px; margin: 24px 0;">
          <h3 style="margin: 0 0 10px 0; color: #166534; font-size: 16px;">🔑 Your Login Credentials</h3>
          <p style="margin: 6px 0;"><strong>Unique Customer ID:</strong> <span style="font-family: monospace; font-size: 18px; color: #0d9488; font-weight: bold; background-color: #ccfbf1; padding: 2px 8px; border-radius: 4px;">${customerId}</span></p>
          <p style="margin: 6px 0;"><strong>Temporary Password:</strong> <span style="font-family: monospace; font-size: 18px; color: #0d9488; font-weight: bold; background-color: #ccfbf1; padding: 2px 8px; border-radius: 4px;">${tempPassword}</span></p>
          <p style="margin: 10px 0 0 0; font-size: 12px; color: #15803d; font-style: italic;">Use your Unique Customer ID and Temporary Password to sign in at our account dashboard.</p>
        </div>

        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 18px; border-radius: 12px; margin: 24px 0;">
          <h3 style="margin: 0 0 10px 0; color: #334155; font-size: 16px;">📋 Subscription Plan Summary</h3>
          <p style="margin: 6px 0;"><strong>Plan Selected:</strong> ${planName}</p>
          <p style="margin: 6px 0;"><strong>Monthly Rate:</strong> ${displayPrice}/month</p>
          <p style="margin: 6px 0;"><strong>Payment Method:</strong> ${isBacs ? 'UK BACS Direct Debit (via Stripe Invoice)' : 'Credit / Debit Card (via Stripe Invoice)'}</p>
          <p style="margin: 6px 0;"><strong>Invoice Amount (Due within 7 Days):</strong> ${displayPrice}</p>
          <p style="margin: 6px 0;"><strong>Invoice Attachment:</strong> SeniorEase_Invoice_${customerId}.pdf</p>
        </div>

        ${invoiceUrl ? `
          <div style="text-align: center; margin: 28px 0;">
            <a href="${invoiceUrl}" target="_blank" style="background-color: #0d9488; color: #ffffff; padding: 14px 28px; text-decoration: none; font-weight: bold; font-size: 16px; border-radius: 8px; display: inline-block; box-shadow: 0 4px 6px -1px rgba(13, 148, 136, 0.3);">View & Pay Stripe Invoice (${displayPrice})</a>
          </div>
        ` : ''}

        <div style="text-align: center; margin: 20px 0;">
          <a href="${loginUrl}" target="_blank" style="background-color: #1e293b; color: #ffffff; padding: 12px 24px; text-decoration: none; font-weight: bold; font-size: 14px; border-radius: 8px; display: inline-block;">Access Account Portal</a>
        </div>

        ${isBacs ? `
          <div style="background-color: #f8fafc; border: 1px dashed #cbd5e1; padding: 12px; border-radius: 8px; margin-top: 20px; font-size: 11px; color: #64748b;">
            <strong>The Direct Debit Guarantee:</strong> This Guarantee is offered by all banks and building societies that accept instructions to pay Direct Debits. If an error is made in the payment of your Direct Debit, you are entitled to a full and immediate refund.
          </div>
        ` : ''}

        <p style="font-size: 13px; color: #64748b; margin-top: 24px;">If you have any questions or require guidance, our UK support team is available Monday to Friday, 9:00 AM – 5:30 PM (UK Time).</p>
        <p style="font-size: 13px; color: #64748b; margin: 0;"><strong>Email:</strong> <a href="mailto:${smtpUser || 'support@senioreease.com'}" style="color: #0d9488;">${smtpUser || 'support@senioreease.com'}</a> | <strong>Phone:</strong> +44 (0) 330 401 0019</p>
      </div>

      <div style="border-top: 1px solid #e2e8f0; padding-top: 16px; text-align: center; font-size: 11px; color: #94a3b8;">
        &copy; ${new Date().getFullYear()} Senior Ease. Registered in England & Wales.<br/>
        14/2E Docklands Business Centre, 10-16 Tiller Road, London, E14 8PX
      </div>
    </div>
  `;
    if (transporter) {
        try {
            let attachments = [];
            try {
                const pdfBuffer = await generateInvoicePDFBuffer({
                    name,
                    to: cleanTo,
                    phone,
                    address,
                    city,
                    postcode,
                    customerId,
                    planName,
                    planPrice,
                    tempPassword,
                    invoiceUrl,
                });
                attachments.push({
                    filename: `SeniorEase_Invoice_${customerId}.pdf`,
                    content: pdfBuffer,
                    contentType: "application/pdf",
                });
                console.log(`[PDF Generator] Successfully generated PDF invoice attachment for ${customerId}`);
            }
            catch (pdfErr) {
                console.error("[PDF Generator Error]:", pdfErr.message);
            }
            const info = await transporter.sendMail({
                from,
                replyTo: smtpUser || "support@senioreease.com",
                to: cleanTo,
                subject: `Welcome to Senior Ease - Invoice & Credentials (Customer ID: ${customerId})`,
                text: textContent,
                html: htmlContent,
                attachments,
            });
            console.log(`[SMTP Success] Invoice PDF and welcome email sent to ${cleanTo}: ${info.messageId}`);
            return { success: true, messageId: info.messageId };
        }
        catch (err) {
            console.error(`[SMTP Error] Failed to send email via SMTP to ${cleanTo}:`, err.message);
            return { success: false, error: err.message };
        }
    }
    else {
        console.warn(`[SMTP Warning] SMTP transporter is not configured.`);
        return { success: false, error: "SMTP credentials (SMTP_HOST, SMTP_USER, SMTP_PASS) are missing or not set in Environment Variables." };
    }
}
async function startServer() {
    const app = express();
    const PORT = 3000;
    const isProduction = process.env.NODE_ENV === "production";
    console.log(`[Server] Starting in ${isProduction ? "PRODUCTION" : "DEVELOPMENT"} mode on port ${PORT}`);
    app.use((req, res, next) => {
        console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
        next();
    });
    // ── Stripe Webhook Endpoint (MUST be registered BEFORE express.json() to capture raw Buffer) ──
    const processedEventIds = new Set();
    app.get("/api/stripe/webhook", (req, res) => {
        res.json({
            status: "ok",
            message: "SeniorEase Stripe Webhook Endpoint is active. Send POST requests with Stripe event payloads and signature header.",
            timestamp: new Date().toISOString()
        });
    });
    app.post("/api/stripe/webhook", express.raw({ type: "application/json" }), async (req, res) => {
        const sig = req.headers["stripe-signature"];
        const webhookSecret = (process.env.STRIPE_WEBHOOKS || process.env.STRIPE_WEBHOOK_SECRET || "").trim();
        if (!webhookSecret) {
            console.error("[Stripe Webhook Error] Webhook signing secret (STRIPE_WEBHOOKS / STRIPE_WEBHOOK_SECRET) is missing or empty.");
            return res.status(500).json({ error: "Webhook signing secret is not configured on server." });
        }
        if (!sig) {
            console.error("[Stripe Webhook Error] Request missing 'stripe-signature' header.");
            return res.status(400).json({ error: "Missing stripe-signature header." });
        }
        let event;
        try {
            const stripe = getStripe();
            event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
        }
        catch (err) {
            console.error(`[Stripe Webhook Error] Signature verification failed: ${err.message}`);
            return res.status(400).send(`Webhook Signature Verification Error: ${err.message}`);
        }
        // Idempotency: avoid duplicate execution if Stripe retries
        if (processedEventIds.has(event.id)) {
            console.log(`[Stripe Webhook] Duplicate event ${event.id} (${event.type}) received; ignoring.`);
            return res.status(200).json({ received: true, duplicate: true, id: event.id });
        }
        processedEventIds.add(event.id);
        if (processedEventIds.size > 5000) {
            const first = processedEventIds.values().next().value;
            if (first)
                processedEventIds.delete(first);
        }
        console.log(`[Stripe Webhook Success] Verified signature for event: ${event.type} [ID: ${event.id}]`);
        try {
            switch (event.type) {
                case "invoice.sent": {
                    const invoice = event.data.object;
                    console.log(`[Stripe Webhook] Invoice Sent: ${invoice.id} | Customer: ${invoice.customer_email || invoice.customer} | Amount: £${((invoice.amount_due || 0) / 100).toFixed(2)} | URL: ${invoice.hosted_invoice_url || "N/A"}`);
                    break;
                }
                case "invoice.finalized": {
                    const invoice = event.data.object;
                    console.log(`[Stripe Webhook] Invoice Finalized: ${invoice.id} | Customer: ${invoice.customer_email || invoice.customer} | Status: ${invoice.status} | Total: £${((invoice.total || 0) / 100).toFixed(2)}`);
                    break;
                }
                case "invoice.payment_failed": {
                    const invoice = event.data.object;
                    console.warn(`[Stripe Webhook] Invoice Payment Failed: ${invoice.id} | Customer: ${invoice.customer_email || invoice.customer} | Attempt: ${invoice.attempt_count}`);
                    break;
                }
                case "invoice.paid": {
                    const invoice = event.data.object;
                    console.log(`[Stripe Webhook] Invoice Paid: ${invoice.id} | Customer: ${invoice.customer_email || invoice.customer} | Amount Paid: £${((invoice.amount_paid || 0) / 100).toFixed(2)} | Status: ${invoice.status}`);
                    break;
                }
                case "checkout.session.completed": {
                    const session = event.data.object;
                    console.log(`[Stripe Webhook] Checkout Session Completed: ${session.id} | Customer: ${session.customer_email || session.customer} | Payment Status: ${session.payment_status} | Mode: ${session.mode}`);
                    break;
                }
                case "customer.subscription.created": {
                    const subscription = event.data.object;
                    console.log(`[Stripe Webhook] Customer Subscription Created: ${subscription.id} | Customer: ${subscription.customer} | Status: ${subscription.status}`);
                    break;
                }
                case "customer.subscription.updated": {
                    const subscription = event.data.object;
                    console.log(`[Stripe Webhook] Customer Subscription Updated: ${subscription.id} | Customer: ${subscription.customer} | Status: ${subscription.status} | CancelAtPeriodEnd: ${subscription.cancel_at_period_end}`);
                    break;
                }
                case "customer.subscription.deleted": {
                    const subscription = event.data.object;
                    console.log(`[Stripe Webhook] Customer Subscription Deleted: ${subscription.id} | Customer: ${subscription.customer} | Status: ${subscription.status}`);
                    break;
                }
                default: {
                    console.log(`[Stripe Webhook] Event ${event.type} [ID: ${event.id}] received & acknowledged.`);
                    break;
                }
            }
        }
        catch (handlerErr) {
            console.error(`[Stripe Webhook Error] Error processing event ${event.id} (${event.type}):`, handlerErr.message);
        }
        return res.status(200).json({ received: true, id: event.id, type: event.type });
    });
    app.use(express.json());
    // ── API Routes ────────────────────────────────────────────────────────────
    app.get("/api/health", (req, res) => {
        res.json({ status: "ok", mode: process.env.NODE_ENV, port: PORT });
    });
    app.get("/admin-ping", (req, res) => {
        res.send("✅ Admin server is alive at " + new Date().toISOString());
    });
    app.post("/api/checkout", async (req, res) => {
        try {
            const { planPrice, planName, customerEmail, customerId, fullName, phone, address, city, postcode, paymentMethod = 'bacs', hasFreeTrial, tempPassword = "Welcome2026!" } = req.body;
            const stripe = getStripe();
            let paymentUrl = "";
            let invoiceId = "";
            let stripeError = null;
            const rawKey = process.env.STRIPE_SECRET_KEY;
            const isRealStripeKey = rawKey && rawKey.startsWith("sk_") && !rawKey.includes("your_stripe_secret_key");
            if (isRealStripeKey) {
                try {
                    const numericPrice = parseFloat((planPrice || "0").toString().replace(/[^0-9.]/g, ""));
                    let unitAmount = Math.round(numericPrice * 100);
                    if (!unitAmount || unitAmount <= 0) {
                        unitAmount = 2999; // Default £29.99
                    }
                    // 1. Create or retrieve Stripe Customer
                    const customer = await stripe.customers.create({
                        email: customerEmail,
                        name: fullName || customerEmail,
                        phone: phone || undefined,
                        address: (address || city || postcode) ? {
                            line1: address || undefined,
                            city: city || undefined,
                            postal_code: postcode || undefined,
                            country: "GB",
                        } : undefined,
                        metadata: {
                            customerId: customerId || "N/A",
                            plan: planName || "Senior Ease Plan"
                        }
                    });
                    // 2. Create Stripe Invoice FIRST with send_invoice collection method
                    const invoice = await stripe.invoices.create({
                        customer: customer.id,
                        collection_method: "send_invoice",
                        days_until_due: 7,
                        currency: "gbp",
                        description: `Welcome to Senior Ease!\nYour Unique Customer ID is: ${customerId || 'N/A'}.\nYour secure temporary password for your account dashboard is: ${tempPassword} (you can change this after logging in).\n\nWe have provisioned your software profile. Please click the payment link below or pay this invoice online to activate your Senior Ease subscription.`,
                        footer: `Senior Ease Subscription | Support Email: support@senioreease.com | Phone: +44 (0) 330 401 0019 | Customer ID: ${customerId || 'N/A'}`,
                        metadata: {
                            customerId: customerId || "N/A",
                            planName: planName || "",
                        }
                    });
                    // 3. Attach line item directly to the newly created invoice.id
                    await stripe.invoiceItems.create({
                        customer: customer.id,
                        invoice: invoice.id,
                        amount: unitAmount,
                        currency: "gbp",
                        description: `${planName || 'Senior Ease Plan'} - Monthly Subscription Coverage (${planPrice || '£29.99'}/mo) (Customer ID: ${customerId || 'N/A'})`,
                    });
                    // 4. Finalize the invoice to open state
                    const finalizedInvoice = await stripe.invoices.finalizeInvoice(invoice.id);
                    invoiceId = finalizedInvoice.id;
                    // 5. Send the invoice email directly to customer via Stripe
                    let sentInvoice = finalizedInvoice;
                    try {
                        sentInvoice = await stripe.invoices.sendInvoice(finalizedInvoice.id);
                        console.log(`[Stripe] Successfully sent invoice email to ${customerEmail} for Invoice ID: ${sentInvoice.id}`);
                    }
                    catch (emailErr) {
                        console.warn("[Stripe] Could not send invoice email automatically:", emailErr.message);
                        stripeError = emailErr.message;
                    }
                    paymentUrl = sentInvoice.hosted_invoice_url || finalizedInvoice.hosted_invoice_url || "";
                }
                catch (sErr) {
                    console.error("[Stripe API Call Failed]:", sErr.message);
                    stripeError = sErr.message;
                }
            }
            else {
                console.log(`[Stripe Notice] No valid STRIPE_SECRET_KEY provided (key='${rawKey || 'none'}'). Skipping live Stripe API call.`);
            }
            // Send direct Welcome & Login Credentials Email with PDF Attachment
            const emailResult = await sendWelcomeEmail({
                to: customerEmail,
                name: fullName || customerEmail,
                phone,
                address,
                city,
                postcode,
                customerId: customerId || "N/A",
                tempPassword: tempPassword,
                planName: planName || "Senior Ease Membership",
                planPrice: planPrice || "£29.99",
                invoiceUrl: paymentUrl,
                paymentMethod,
                hasFreeTrial: Boolean(hasFreeTrial)
            });
            res.json({
                status: "success",
                url: paymentUrl,
                invoice_id: invoiceId,
                customerId,
                tempPassword,
                stripeError,
                emailResult
            });
        }
        catch (error) {
            console.error("[Checkout Error]", error);
            res.status(500).json({ status: "error", message: error.message });
        }
    });
    app.post("/api/send-welcome-email", async (req, res) => {
        try {
            const { email, name, phone, address, city, postcode, customerId, tempPassword = "Welcome2026!", planName = "Senior Ease Membership", planPrice = "£17.99", invoiceUrl } = req.body;
            const result = await sendWelcomeEmail({
                to: email,
                name: name || email,
                phone,
                address,
                city,
                postcode,
                customerId: customerId || "N/A",
                tempPassword,
                planName,
                planPrice,
                invoiceUrl
            });
            res.json({ status: "success", result });
        }
        catch (err) {
            res.status(500).json({ status: "error", message: err.message });
        }
    });
    // ── Static / SPA Serving ──────────────────────────────────────────────────
    let distPath = "";
    let vite = null;
    if (!isProduction) {
        // Dev mode: use Vite middleware with custom appType to intercept HTML requests
        vite = await createViteServer({
            server: { middlewareMode: true },
            appType: "custom",
        });
        app.use(vite.middlewares);
    }
    else {
        // Production mode: serve built files from dist/
        // Try to find the correct dist directory in multiple common locations
        const possiblePaths = [
            path.resolve(process.cwd(), "dist"),
            path.resolve(__dirname, "../dist"),
            path.resolve(__dirname, "dist"),
            path.resolve(__dirname, "../../dist"),
        ];
        distPath = possiblePaths[0];
        console.log(`[Server] Searching for dist folder. Current directory: ${process.cwd()}, __dirname: ${__dirname}`);
        for (const p of possiblePaths) {
            const indexCheck = path.join(p, "index.html");
            console.log(`[Server] Checking path: ${p} (index.html exists: ${fs.existsSync(indexCheck)})`);
            if (fs.existsSync(p) && fs.existsSync(indexCheck)) {
                distPath = p;
                console.log(`[Server] Found valid dist folder at: ${distPath}`);
                break;
            }
        }
        console.log(`[Server] Final choice for serving static files: ${distPath}`);
        // Serve static assets (JS, CSS, images, etc.) without automatic directory redirection
        app.use(express.static(distPath, { index: false, redirect: false }));
    }
    // Unified routing handler for HTML pages (both Dev & Production)
    app.get("*", (req, res, next) => {
        // Ignore API and admin-ping routes
        if (req.path.startsWith("/api/") || req.path === "/admin-ping") {
            return next();
        }
        // Do not serve index.html for static assets / physical files that were not found
        const ext = path.extname(req.path).toLowerCase();
        const isAssetRoute = req.path.startsWith("/assets/") || req.path.startsWith("/images/") || [
            ".js", ".css", ".png", ".jpg", ".jpeg", ".gif", ".svg", ".ico", ".woff", ".woff2", ".ttf", ".json", ".xml", ".txt"
        ].includes(ext);
        if (isAssetRoute) {
            if (vite)
                return next();
            res.status(404).send("Asset not found");
            return;
        }
        const normalizedPath = req.path.toLowerCase().replace(/\/$/, "") || "/";
        // 1. Check if a pre-rendered static HTML file exists for this route (Production only)
        if (!vite) {
            let routeFile = normalizedPath;
            if (routeFile === "/") {
                routeFile = "/index.html";
            }
            else {
                routeFile = `${routeFile}/index.html`;
            }
            const preRenderedPath = path.join(distPath, routeFile);
            if (fs.existsSync(preRenderedPath)) {
                console.log(`[SPA Fallback] Serving pre-rendered static file for ${req.path}`);
                res.sendFile(preRenderedPath);
                return;
            }
        }
        // 2. Otherwise fall back to reading index.html and doing runtime replacements
        const indexPath = vite
            ? path.resolve(rootPath, "index.html")
            : path.resolve(distPath, "index.html");
        fs.readFile(indexPath, "utf8", async (err, html) => {
            if (err) {
                console.error("[SPA Fallback Error]", err);
                res.status(500).send("Could not serve app. Please check the build.");
                return;
            }
            const normalizedPath = req.path.toLowerCase().replace(/\/$/, "") || "/";
            let pageTitle = "SeniorEase - Making Everyday Technology Easier for Seniors";
            let pageDescription = "SeniorEase makes technology simple and accessible for seniors. Check out our affordable, clear, and transparent pricing packages for smartphone, tablet, and online support.";
            let staticHTML = "";
            // Common Header Navigation for pre-rendered pages
            const getHeader = (active) => `
          <header style="padding: 20px; background: #0d9488; color: white; border-bottom: 4px solid #0f766e; font-family: system-ui, -apple-system, sans-serif;">
            <div style="max-width: 1200px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 15px;">
              <strong style="font-size: 1.5rem; letter-spacing: -0.05em; font-weight: bold;">SeniorEase</strong>
              <nav style="display: flex; gap: 15px; flex-wrap: wrap;">
                <a href="/" style="color: white; font-weight: 500; text-decoration: ${active === "home" ? "underline" : "none"};">Home</a>
                <a href="/about" style="color: white; font-weight: 500; text-decoration: ${active === "about" ? "underline" : "none"};">About Us</a>
                <a href="/services" style="color: white; font-weight: 500; text-decoration: ${active === "services" ? "underline" : "none"};">Our Services</a>
                <a href="/how-it-works" style="color: white; font-weight: 500; text-decoration: ${active === "how-it-works" ? "underline" : "none"};">How It Works</a>
                <a href="/pricing" style="color: white; font-weight: 500; text-decoration: ${active === "pricing" ? "underline" : "none"};">Pricing Plans</a>
                <a href="/faq" style="color: white; font-weight: 500; text-decoration: ${active === "faq" ? "underline" : "none"};">FAQ</a>
                <a href="/contact" style="color: white; font-weight: 500; text-decoration: ${active === "contact" ? "underline" : "none"};">Contact Support</a>
              </nav>
            </div>
          </header>
        `;
            // Common Footer for pre-rendered pages
            const footerHTML = `
          <footer style="background: #0f172a; color: #94a3b8; padding: 40px 20px; border-top: 1px solid #1e293b; font-family: system-ui, -apple-system, sans-serif; text-align: center; font-size: 0.9rem; margin-top: 60px;">
            <div style="max-width: 1200px; margin: 0 auto;">
              <div style="padding: 15px 0; border-bottom: 1px solid #1e293b; margin-bottom: 20px;">
                <p style="font-size: 0.85rem; font-weight: 600; color: #2dd4bf; margin: 0; letter-spacing: 0.5px;">
                  Secure payments • SSL encrypted • UK-based support • GDPR compliant
                </p>
              </div>
              <p>&copy; 2026 SeniorEase. All rights reserved.</p>
              <p style="margin-top: 10px; font-size: 0.8rem; color: #64748b; max-width: 750px; margin-left: auto; margin-right: auto; line-height: 1.5;">
                <strong style="color: #2dd4bf;">Important Notice:</strong> SeniorEase (senioreease.com) is a digital technology learning and support SaaS service for older adults. We are an independent UK technology support platform and are <span style="text-decoration: underline; color: #99f6e4;">not affiliated</span> with any senior living, residential care homes, or property discovery platforms.
              </p>
              <p style="margin-top: 15px; display: flex; justify-content: center; flex-wrap: wrap; gap: 15px;">
                <a href="/terms" style="color: #0d9488; text-decoration: none;">Terms & Conditions</a>
                <a href="/privacy" style="color: #0d9488; text-decoration: none;">Privacy Policy</a>
                <a href="/cookies" style="color: #0d9488; text-decoration: none;">Cookie Policy</a>
                <a href="/refund" style="color: #0d9488; text-decoration: none;">Refund / Cancellation Policy</a>
                <a href="/sla" style="color: #0d9488; text-decoration: none;">SLA Agreement</a>
                <a href="/disclaimer" style="color: #0d9488; text-decoration: none;">Disclaimer</a>
                <a href="/gdpr" style="color: #0d9488; text-decoration: none;">GDPR Compliance</a>
                <a href="/nhs-standards" style="color: #0d9488; text-decoration: none;">Our Commitment</a>
              </p>
            </div>
          </footer>
        `;
            if (normalizedPath === "/") {
                pageTitle = "SeniorEase - Easy Digital Learning & Support for Seniors in the UK";
                pageDescription = "SeniorEase is a Software as a Service (SaaS) platform that assists older adults with everyday technology — combining intuitive secure software with friendly digital confidence support. Get smartphone, tablet, and online support today.";
                staticHTML = `
            <div style="font-family: system-ui, -apple-system, sans-serif; color: #1e293b; background-color: #f8fafc; min-height: 100vh; display: flex; flex-direction: column;">
              ${getHeader("home")}
              <main style="max-width: 1000px; margin: 40px auto; padding: 0 20px; line-height: 1.7; flex: 1;">
                <div style="text-align: center; margin-bottom: 50px;">
                  <span style="color: #0d9488; font-weight: bold; text-transform: uppercase; letter-spacing: 0.1em; font-size: 0.9rem; display: inline-block; padding: 5px 15px; background: #e0f2fe; border-radius: 9999px;">Friendly UK-Based Assistance</span>
                  <h1 style="font-size: 3rem; font-weight: 800; margin-top: 15px; color: #0f172a; tracking: -0.02em;">Digital Education & SeniorEase Subscription for Seniors</h1>
                  <p style="font-size: 1.25rem; color: #475569; max-width: 750px; margin: 20px auto; line-height: 1.6;">SeniorEase is a Software as a Service (SaaS) platform that assists older adults with everyday technology — combining intuitive secure software with friendly digital confidence support.</p>
                  <p style="font-size: 0.95rem; color: #0f766e; font-weight: 600;">Support Hours: Monday to Friday, 9:00 AM – 5:30 PM (UK Time, GMT/BST)</p>
                  <div style="margin: 30px 0;">
                    <a href="/pricing" style="background: #0d9488; color: white; padding: 14px 28px; text-decoration: none; border-radius: 9999px; font-weight: bold; margin-right: 15px; display: inline-block; box-shadow: 0 4px 6px -1px rgba(13, 148, 136, 0.2);">View Pricing Plans</a>
                    <a href="/contact" style="background: #e2e8f0; color: #1e293b; padding: 14px 28px; text-decoration: none; border-radius: 9999px; font-weight: bold; display: inline-block;">Book Free Intro Call</a>
                  </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 25px; margin-top: 50px;">
                  <div style="background: white; padding: 30px; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                    <h3 style="color: #0d9488; margin-top: 0; font-size: 1.3rem;">Gentle Device Tutoring</h3>
                    <p style="color: #475569; margin-bottom: 0;">Learn how to send photos, chat on WhatsApp, read emails, and call your family using Zoom or FaceTime safely.</p>
                  </div>
                  <div style="background: white; padding: 30px; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                    <h3 style="color: #0d9488; margin-top: 0; font-size: 1.3rem;">Scam Protection Training</h3>
                    <p style="color: #475569; margin-bottom: 0;">Learn to detect suspicious messages, verify links, block automated calls, and protect your digital privacy.</p>
                  </div>
                  <div style="background: white; padding: 30px; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                    <h3 style="color: #0d9488; margin-top: 0; font-size: 1.3rem;">Family Notifications</h3>
                    <p style="color: #475569; margin-bottom: 0;">With the customer's permission, we keep families updated on the training logs and learning progress of their loved ones for extra reassurance.</p>
                  </div>
                </div>
              </main>
              ${footerHTML}
            </div>
          `;
            }
            else if (normalizedPath === "/pricing") {
                pageTitle = "Simple Pricing Plans | SeniorEase - Digital Support & Education";
                pageDescription = "Explore simple and clear monthly pricing plans for SeniorEase digital education and SeniorEase subscriptions. Choose from Essential Care (£9.99/mo), Plus Care (£17.99/mo), or Family Care (£29.99/mo) support tiers.";
                staticHTML = `
            <div style="font-family: system-ui, -apple-system, sans-serif; color: #1e293b; background-color: #f8fafc; min-height: 100vh; display: flex; flex-direction: column;">
              ${getHeader("pricing")}
              <main style="max-width: 1000px; margin: 40px auto; padding: 0 20px; line-height: 1.7; flex: 1;">
                <div style="text-align: center; margin-bottom: 40px;">
                  <span style="color: #0d9488; font-weight: bold; text-transform: uppercase; letter-spacing: 0.1em; font-size: 0.9rem;">Simple Subscriptions</span>
                  <h1 style="font-size: 2.8rem; font-weight: 800; margin-top: 10px; color: #0f172a; tracking: -0.02em;">Affordable SeniorEase Subscription Plans for Seniors</h1>
                  <p style="font-size: 1.25rem; color: #475569; max-width: 650px; margin: 20px auto; line-height: 1.6;">Our simple subscription packages are tailored for seniors and their families. Transparent, cancel-anytime, with zero hidden fees.</p>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 30px; margin-top: 30px;">
                  <!-- Essential Care -->
                  <div style="border: 2px solid #e2e8f0; border-radius: 16px; padding: 30px; background: white; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                    <h3 style="font-size: 1.5rem; color: #1e293b; margin: 0; font-weight: bold;">Essential Care</h3>
                    <p style="color: #64748b; margin-top: 5px;">Basic software platform access for occasional learning.</p>
                    <div style="margin: 20px 0;">
                      <span style="font-size: 2.5rem; font-weight: bold; color: #0d9488;">£9.99</span>
                      <span style="color: #64748b;"> / month</span>
                    </div>
                    <ul style="padding-left: 20px; color: #475569; line-height: 1.8;">
                      <li>Up to 2 support requests per month</li>
                      <li>Help with smartphones, tablets, or laptops</li>
                      <li>Support via Phone, WhatsApp, or Email</li>
                      <li>Support Hours: Mon–Fri, 9:00 AM – 5:30 PM (UK Time)</li>
                      <li>Centralized SeniorEase user dashboard</li>
                      <li>Comprehensive digital learning library</li>
                    </ul>
                    <a href="/pricing" style="display: block; text-align: center; background: #0d9488; color: white; padding: 12px; border-radius: 8px; font-weight: bold; text-decoration: none; margin-top: 30px;">Choose Essential Care — £9.99/month</a>
                  </div>

                  <!-- Plus Care -->
                  <div style="border: 2px solid #0d9488; border-radius: 16px; padding: 30px; background: white; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); position: relative;">
                    <span style="position: absolute; top: -15px; right: 20px; background: #0d9488; color: white; padding: 4px 12px; border-radius: 9999px; font-size: 0.8rem; font-weight: bold;">Most Popular</span>
                    <h3 style="font-size: 1.5rem; color: #1e293b; margin: 0; font-weight: bold;">Plus Care</h3>
                    <p style="color: #64748b; margin-top: 5px;">Full portal access for seniors who need more regular support.</p>
                    <div style="margin: 20px 0;">
                      <span style="font-size: 2.5rem; font-weight: bold; color: #0d9488;">£17.99</span>
                      <span style="color: #64748b;"> / month</span>
                    </div>
                    <ul style="padding-left: 20px; color: #475569; line-height: 1.8;">
                      <li>Up to 5 support requests per month</li>
                      <li>1 Scheduled 1-on-1 support/learning call</li>
                      <li>Priority queue handling</li>
                      <li>Support Hours: Mon–Fri, 9:00 AM – 5:30 PM (UK Time)</li>
                      <li>Comprehensive help with all devices</li>
                      <li>Family notification options</li>
                    </ul>
                    <a href="/pricing" style="display: block; text-align: center; background: #0d9488; color: white; padding: 12px; border-radius: 8px; font-weight: bold; text-decoration: none; margin-top: 30px;">Choose Plus Care — £17.99/month</a>
                  </div>

                  <!-- Family Care -->
                  <div style="border: 2px solid #e2e8f0; border-radius: 16px; padding: 30px; background: white; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                    <h3 style="font-size: 1.5rem; color: #1e293b; margin: 0; font-weight: bold;">Family Care</h3>
                    <p style="color: #64748b; margin-top: 5px;">Multi-user software access designed for families to support a loved one.</p>
                    <div style="margin: 20px 0;">
                      <span style="font-size: 2.5rem; font-weight: bold; color: #0d9488;">£29.99</span>
                      <span style="color: #64748b;"> / month</span>
                    </div>
                    <ul style="padding-left: 20px; color: #475569; line-height: 1.8;">
                      <li>Priority handling & dedicated support team</li>
                      <li>Monthly check-in call with your loved one</li>
                      <li>Assistance setting up video call systems</li>
                      <li>Support Hours: Mon–Fri, 9:00 AM – 5:30 PM (UK Time)</li>
                      <li>Email/WhatsApp progress updates for family</li>
                      <li>Unlimited learning portal access</li>
                    </ul>
                    <a href="/pricing" style="display: block; text-align: center; background: #0d9488; color: white; padding: 12px; border-radius: 8px; font-weight: bold; text-decoration: none; margin-top: 30px;">Choose Family Care — £29.99/month</a>
                  </div>
                </div>

                <div style="margin-top: 50px; background: #f8fafc; padding: 30px; border-radius: 16px; border: 1px solid #e2e8f0;">
                  <h2 style="font-size: 1.8rem; font-weight: bold; color: #0f172a; text-align: center; margin-bottom: 20px;">Payment Methods & Options</h2>
                  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px;">
                    <div style="background: white; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0;">
                      <h3 style="color: #0f172a; font-size: 1.2rem; margin: 0 0 10px 0;">Pay by Direct Debit (Stripe)</h3>
                      <ul style="color: #475569; padding-left: 20px; line-height: 1.6;">
                        <li>Setting up a BACS mandate does not collect money immediately</li>
                        <li>Stripe Bacs takes ~7 business days to confirm a new mandate (~4 business days with an existing mandate)</li>
                        <li>Protected by the UK Direct Debit Guarantee with advance notice (~3 working days)</li>
                        <li>Cancel anytime via My Account dashboard, email, or phone (or directly at your bank)</li>
                      </ul>
                    </div>
                    <div style="background: white; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0;">
                      <h3 style="color: #0f172a; font-size: 1.2rem; margin: 0 0 10px 0;">Pay by Card (Stripe)</h3>
                      <ul style="color: #475569; padding-left: 20px; line-height: 1.6;">
                        <li>Secure payments powered by Stripe</li>
                        <li>Supports all major debit and credit cards</li>
                        <li>256-bit bank-grade SSL encryption</li>
                        <li>Instant automated payment receipts</li>
                      </ul>
                    </div>
                  </div>
                  <div style="background: #0f172a; color: white; padding: 20px; border-radius: 12px; margin-top: 20px;">
                    <p style="margin: 0; font-size: 0.95rem; line-height: 1.6;"><strong>Note: Invoices & Payment Links:</strong> We send your Stripe invoice (due within 7 days) and payment link directly to your registered email address so you can pay using your preferred method. Support Hours: Monday to Friday, 9:00 AM – 5:30 PM (UK Time, GMT/BST).</p>
                  </div>
                </div>
              </main>
              ${footerHTML}
            </div>
          `;
            }
            else if (normalizedPath === "/about") {
                pageTitle = "About Us | SeniorEase - Empowering Senior Digital Confidence";
                pageDescription = "Learn about SeniorEase's mission to make technology less stressful and more accessible for older adults in the UK. Discover our story and values.";
                staticHTML = `
            <div style="font-family: system-ui, -apple-system, sans-serif; color: #1e293b; background-color: #f8fafc; min-height: 100vh; display: flex; flex-direction: column;">
              ${getHeader("about")}
              <main style="max-width: 800px; margin: 40px auto; padding: 0 20px; line-height: 1.7; flex: 1;">
                <span style="color: #0d9488; font-weight: bold; text-transform: uppercase; letter-spacing: 0.1em; font-size: 0.9rem;">Our Mission & Vision</span>
                <h1 style="font-size: 2.8rem; font-weight: 800; margin-top: 10px; color: #0f172a;">About SeniorEase</h1>
                <p style="font-size: 1.25rem; color: #475569; line-height: 1.6; font-weight: bold; margin-bottom: 30px;">Helping senior citizens feel more confident, comfortable, and supported in today’s fast-paced digital world.</p>
                
                <h2 style="font-size: 1.8rem; font-weight: 700; color: #0f172a; margin-top: 30px;">Why We Started</h2>
                <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 25px; border-radius: 12px; margin-bottom: 30px;">
                  <p style="color: #166534; font-size: 1.15rem; font-weight: bold; margin-top: 0;">SeniorEase was founded with one simple goal: to help older adults feel confident using everyday technology.</p>
                  <p style="color: #15803d; margin-bottom: 0;">We believe no one should feel excluded from digital life because technology feels confusing or intimidating. Our mission is to provide friendly, patient, and reliable digital support that empowers seniors to stay connected, independent, and secure.</p>
                </div>

                <h2 style="font-size: 1.8rem; font-weight: 700; color: #0f172a; margin-top: 30px;">Technology Shouldn’t Feel Overwhelming</h2>
                <p style="color: #475569;">SeniorEase was created to provide a Software as a Service (SaaS) platform that makes everyday technology feel less overwhelming for older adults and their families. As more parts of life move online, many senior citizens are left feeling confused, frustrated, or unsupported when it comes to using phones, apps, emails, online forms, and digital communication tools. SeniorEase exists to provide secure tools, a centralized dashboard, and practical learning that makes everyday digital life easier to manage.</p>
                <p style="color: #475569;">At SeniorEase, we created a comprehensive SaaS platform and support subscription to help make everyday technology easier, calmer, and less intimidating. We provide the software tools and the patient, friendly voice on the end of the phone when things go wrong.</p>
                
                <h3 style="font-size: 1.4rem; font-weight: 700; color: #0f172a; margin-top: 30px;">Our Core Values</h3>
                <p style="color: #475569;">Everything we build, teach, and communicate at SeniorEase is guided by six fundamental principles:</p>
                <ul style="line-height: 2; color: #475569; padding-left: 20px;">
                  <li><strong>Compassion:</strong> We lead with empathy, understanding the emotional hurdles that can accompany learning new technology.</li>
                  <li><strong>Patience:</strong> We never rush, never judge, and always move at a calm, unrushed pace that suits you.</li>
                  <li><strong>Simplicity:</strong> We strip away confusing tech jargon and explain everyday digital tasks in clear, plain English.</li>
                  <li><strong>Security:</strong> We prioritize your digital safety, helping you identify scams and keep personal accounts protected.</li>
                  <li><strong>Respect:</strong> We treat every older adult with the warmth, patience, and dignity they truly deserve.</li>
                  <li><strong>Reliability:</strong> You and your family can always depend on us for consistent, trustworthy UK-based support.</li>
                </ul>
              </main>
              ${footerHTML}
            </div>
          `;
            }
            else if (normalizedPath === "/services") {
                pageTitle = "Our Services | SeniorEase - Digital Support Platform";
                pageDescription = "SeniorEase provides simple digital learning, smartphone and tablet guidance, scam awareness, online account setups, and patient technology assistance tailored for UK seniors.";
                staticHTML = `
            <div style="font-family: system-ui, -apple-system, sans-serif; color: #1e293b; background-color: #f8fafc; min-height: 100vh; display: flex; flex-direction: column;">
              ${getHeader("services")}
              <main style="max-width: 800px; margin: 40px auto; padding: 0 20px; line-height: 1.7; flex: 1;">
                <span style="color: #0d9488; font-weight: bold; text-transform: uppercase; letter-spacing: 0.1em; font-size: 0.9rem;">Gentle Technology Support</span>
                <h1 style="font-size: 2.8rem; font-weight: 800; margin-top: 10px; color: #0f172a;">Our Support Services</h1>
                <p style="font-size: 1.25rem; color: #475569; margin-bottom: 30px;">Simple training, patient troubleshooting, and friendly guidance for smartphones, tablets, banking, and online safety.</p>
                
                <h2 style="font-size: 1.8rem; font-weight: 700; color: #0f172a; margin-top: 30px;">How We Can Help You:</h2>
                <ul style="line-height: 2; color: #475569; padding-left: 20px; font-size: 1.1rem;">
                  <li><strong>Smartphone & Tablet Help:</strong> Learn apps, send photos on WhatsApp, and video call family.</li>
                  <li><strong>Safe Online Accounts:</strong> Access online banking safely, manage energy/water utilities, and pay securely.</li>
                  <li><strong>Anti-Scam Awareness:</strong> Identify fraudulent messages, fake links, and dangerous phishing scams.</li>
                  <li><strong>Digital Confidence Training:</strong> Empowering seniors to navigate modern web interfaces with absolute peace of mind.</li>
                </ul>
                <div style="background: #f0fdfa; border: 2px solid #99f6e4; border-radius: 16px; padding: 25px; margin-top: 30px;">
                  <h2 style="font-size: 1.4rem; font-weight: 700; color: #0f172a; margin-top: 0; margin-bottom: 10px;">Your Security Comes First</h2>
                  <p style="color: #334155; margin-bottom: 0;">SeniorEase provides guidance and education to help customers use online banking safely. We will never ask customers to disclose their banking passwords, PINs or one-time passcodes. Customers always remain in control of their accounts and financial transactions.</p>
                </div>
              </main>
              ${footerHTML}
            </div>
          `;
            }
            else if (normalizedPath === "/how-it-works") {
                pageTitle = "How It Works | SeniorEase - Easy Support Steps";
                pageDescription = "Discover our easy 3-step setup to get digital support and learning with SeniorEase. No complex procedures, simple clear guidance.";
                staticHTML = `
            <div style="font-family: system-ui, -apple-system, sans-serif; color: #1e293b; background-color: #f8fafc; min-height: 100vh; display: flex; flex-direction: column;">
              ${getHeader("how-it-works")}
              <main style="max-width: 800px; margin: 40px auto; padding: 0 20px; line-height: 1.7; flex: 1;">
                <span style="color: #0d9488; font-weight: bold; text-transform: uppercase; letter-spacing: 0.1em; font-size: 0.9rem;">Simple Setup</span>
                <h1 style="font-size: 2.8rem; font-weight: 800; margin-top: 10px; color: #0f172a;">How SeniorEase Works</h1>
                <p style="font-size: 1.25rem; color: #475569; margin-bottom: 30px;">We have designed our support process to be as straightforward and friendly as possible. Here is how we get you set up with stress-free technology support.</p>
                
                <div style="margin-top: 30px; display: flex; flex-direction: column; gap: 30px;">
                  <div style="background: white; padding: 25px; border-radius: 12px; border: 1px solid #e2e8f0; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
                    <h3 style="color: #0d9488; margin-top: 0; font-size: 1.4rem; font-weight: bold;">Step 1: Free Introductory Call</h3>
                    <p style="color: #475569; margin-bottom: 0;">We speak with you or a family member to understand what devices you use and where you need help. No pressure, just a friendly chat.</p>
                  </div>
                  <div style="background: white; padding: 25px; border-radius: 12px; border: 1px solid #e2e8f0; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
                    <h3 style="color: #0d9488; margin-top: 0; font-size: 1.4rem; font-weight: bold;">Step 2: Choose Your Support Plan</h3>
                    <p style="color: #475569; margin-bottom: 0;">Select a monthly support plan that matches your needs. No minimum-term contracts; cancel anytime through your My Account dashboard, by email, or by phone (effective at the end of your current paid billing period).</p>
                  </div>
                  <div style="background: white; padding: 25px; border-radius: 12px; border: 1px solid #e2e8f0; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
                    <h3 style="color: #0d9488; margin-top: 0; font-size: 1.4rem; font-weight: bold;">Step 3: Access Dedicated Digital Care</h3>
                    <p style="color: #475569; margin-bottom: 0;">Get in touch via phone, WhatsApp, or email whenever you have a technical question or need assistance. Our UK-based helpdesk handles everything patiently.</p>
                  </div>
                </div>
              </main>
              ${footerHTML}
            </div>
          `;
            }
            else if (normalizedPath === "/faq") {
                pageTitle = "Frequently Asked Questions | SeniorEase";
                pageDescription = "Find clear answers to common questions about SeniorEase subscriptions, billing, device coverage, cancellations, and security training.";
                staticHTML = `
            <div style="font-family: system-ui, -apple-system, sans-serif; color: #1e293b; background-color: #f8fafc; min-height: 100vh; display: flex; flex-direction: column;">
              ${getHeader("faq")}
              <main style="max-width: 800px; margin: 40px auto; padding: 0 20px; line-height: 1.7; flex: 1;">
                <span style="color: #0d9488; font-weight: bold; text-transform: uppercase; letter-spacing: 0.1em; font-size: 0.9rem;">Help Center</span>
                <h1 style="font-size: 2.8rem; font-weight: 800; margin-top: 10px; color: #0f172a;">Frequently Asked Questions</h1>
                <p style="font-size: 1.25rem; color: #475569; margin-bottom: 30px;">Find clear, jargon-free answers to common questions about SeniorEase services, devices, and billing.</p>
                
                <div style="display: flex; flex-direction: column; gap: 20px; margin-top: 30px;">
                  <div style="background: white; padding: 25px; border-radius: 12px; border: 1px solid #e2e8f0;">
                    <h3 style="color: #0d9488; margin-top: 0; font-weight: bold;">What devices do you support?</h3>
                    <p style="color: #475569; margin-bottom: 0;">We support all common personal devices including iPhones, Android smartphones, iPads, Android tablets, Windows laptops/computers, MacBooks, and smart home assistance speakers.</p>
                  </div>
                  <div style="background: white; padding: 25px; border-radius: 12px; border: 1px solid #e2e8f0;">
                    <h3 style="color: #0d9488; margin-top: 0; font-weight: bold;">How does billing work?</h3>
                    <p style="color: #475569; margin-bottom: 0;">Subscriptions are processed securely via Stripe Card or BACS Direct Debit. Payments are billed automatically on a rolling monthly basis on the date you subscribe. There are absolutely no contracts or hidden fees.</p>
                  </div>
                  <div style="background: white; padding: 25px; border-radius: 12px; border: 1px solid #e2e8f0;">
                    <h3 style="color: #0d9488; margin-top: 0; font-weight: bold;">Can I cancel or change plans?</h3>
                    <p style="color: #475569; margin-bottom: 0;">Yes, absolutely! You can cancel, upgrade, or downgrade your subscription at any time. Simply sign into your My Account dashboard, click "Cancel Subscription", email support@senioreease.com, or call +44 (0) 330 401 0019. Cancellations take effect at the end of your current paid billing period, so you retain full access until that date and no further payments will be taken. Under our 14-day cooling-off period, a full refund is available if no support has begun immediately, or a proportional refund after deducting sessions already provided (processed within 5–10 business days).</p>
                  </div>
                  <div style="background: white; padding: 25px; border-radius: 12px; border: 1px solid #e2e8f0;">
                    <h3 style="color: #0d9488; margin-top: 0; font-weight: bold;">What are your support hours?</h3>
                    <p style="color: #475569; margin-bottom: 0;">Our UK-based support team is available Monday to Friday, 9:00 AM – 5:30 PM (UK Time, GMT/BST). Requests received outside these hours are handled on the next business day.</p>
                  </div>
                  <div style="background: white; padding: 25px; border-radius: 12px; border: 1px solid #e2e8f0;">
                    <h3 style="color: #0d9488; margin-top: 0; font-weight: bold;">Who is this service designed for?</h3>
                    <p style="color: #475569; margin-bottom: 0;">It's designed for senior citizens who want to become confident online and families who want reassurance that their older loved ones have expert, safe, friendly support always ready to help.</p>
                  </div>

                  <h2 style="font-size: 1.8rem; font-weight: bold; color: #0f172a; margin-top: 30px; margin-bottom: 10px;">Direct Debit & Payment FAQs</h2>
                  <div style="background: #0f172a; color: white; padding: 25px; border-radius: 12px; border: 1px solid #1e293b; margin-bottom: 10px;">
                    <h3 style="color: #2dd4bf; margin-top: 0; font-weight: bold;">Protected by the UK Direct Debit Guarantee</h3>
                    <p style="color: #94a3b8; margin-bottom: 0; line-height: 1.6;">All Direct Debit collections are processed securely by Stripe and are fully protected by the UK Consumer Direct Debit Guarantee. You receive advance notice prior to any collection, and you are entitled to an immediate refund from your bank in the unlikely event of any error.</p>
                  </div>
                  <div style="background: white; padding: 25px; border-radius: 12px; border: 1px solid #e2e8f0;">
                    <h3 style="color: #0d9488; margin-top: 0; font-weight: bold;">When will payment be collected?</h3>
                    <p style="color: #475569; margin-bottom: 0;">When you register, Stripe emails your invoice (due within 7 days). Setting up a Direct Debit mandate does not collect money immediately from your bank account. Once you submit your BACS Direct Debit details on the Stripe invoice, your first monthly payment is initiated and Stripe Bacs takes approximately 7 business days to confirm when setting up a new mandate (around 4 business days with an existing mandate). Your membership activates once payment confirmation completes, and subsequent monthly payments are collected on or around the same monthly date with advance email notice.</p>
                  </div>
                  <div style="background: white; padding: 25px; border-radius: 12px; border: 1px solid #e2e8f0;">
                    <h3 style="color: #0d9488; margin-top: 0; font-weight: bold;">How do I cancel my subscription vs cancelling Direct Debit at my bank?</h3>
                    <p style="color: #475569; margin-bottom: 0;">Cancelling your SeniorEase subscription (via your My Account dashboard, emailing support@senioreease.com, or calling +44 (0) 330 401 0019) ends your membership at the end of your current paid billing period. We will stop future subscription billing and recurring payment collections in accordance with your cancellation date. Your existing Direct Debit mandate may remain active unless separately cancelled, and no further subscription payments will be collected after your cancellation takes effect. By contrast, cancelling a Direct Debit instruction directly at your bank stops bank collections immediately under UK banking rules, but does not automatically notify SeniorEase — so please also cancel with us directly so your billing record stays up to date.</p>
                  </div>
                  <div style="background: white; padding: 25px; border-radius: 12px; border: 1px solid #e2e8f0;">
                    <h3 style="color: #0d9488; margin-top: 0; font-weight: bold;">Will I receive advance notice before collections?</h3>
                    <p style="color: #475569; margin-bottom: 0;">Yes, absolutely! In strict accordance with the UK Direct Debit Guarantee and Stripe Bacs banking protocols, you will always receive advance notification by email (typically 3 working days prior) before any payment is collected from your bank account. This advance notice clearly states the collection amount, due date, and mandate reference number, ensuring total financial clarity and peace of mind.</p>
                  </div>
                  <div style="background: white; padding: 25px; border-radius: 12px; border: 1px solid #e2e8f0;">
                    <h3 style="color: #0d9488; margin-top: 0; font-weight: bold;">What is the Direct Debit Guarantee?</h3>
                    <p style="color: #475569; margin-bottom: 0;">The Direct Debit Guarantee is offered by all UK banks and building societies that accept instructions to pay Direct Debits. It protects you against incorrect payments: if an error is made in the payment of your Direct Debit by SeniorEase, Stripe, or your bank, you are entitled to a full and immediate refund of the amount paid from your bank or building society. Additionally, if you receive a refund you are not entitled to, you must pay it back when requested.</p>
                  </div>
                  <div style="background: white; padding: 25px; border-radius: 12px; border: 1px solid #e2e8f0;">
                    <h3 style="color: #0d9488; margin-top: 0; font-weight: bold;">Can I change my bank details or payment method later?</h3>
                    <p style="color: #475569; margin-bottom: 0;">Yes! If you change your bank account or wish to switch your payment method (for example, moving from debit card billing via Stripe to Bacs Direct Debit via Stripe, or vice versa), simply log into your SeniorEase dashboard and visit the 'Billing & Payment Methods' section. From there, you can securely update your bank details or set up a new mandate without any interruption to your SeniorEase subscription coverage. Our team is also happy to assist you over the phone or by email if needed.</p>
                  </div>
                </div>
              </main>
              ${footerHTML}
            </div>
          `;
            }
            else if (normalizedPath === "/contact") {
                pageTitle = "Contact Support | SeniorEase - Here to Assist You";
                pageDescription = "Get in touch with the SeniorEase support team. Phone us on +44 330 401 0019, email support@senioreease.com, or book an introductory call.";
                staticHTML = `
            <div style="font-family: system-ui, -apple-system, sans-serif; color: #1e293b; background-color: #f8fafc; min-height: 100vh; display: flex; flex-direction: column;">
              ${getHeader("contact")}
              <main style="max-width: 800px; margin: 40px auto; padding: 0 20px; line-height: 1.7; flex: 1;">
                <span style="color: #0d9488; font-weight: bold; text-transform: uppercase; letter-spacing: 0.1em; font-size: 0.9rem;">Contact Us</span>
                <h1 style="font-size: 2.8rem; font-weight: 800; margin-top: 10px; color: #0f172a;">Contact SeniorEase</h1>
                <p style="font-size: 1.25rem; color: #475569; margin-bottom: 30px;">Speak with our UK-based team of patient support advisors. We're here to help.</p>
                
                <div style="background: white; padding: 35px; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                  <h2 style="font-size: 1.5rem; color: #1e293b; margin-top: 0; margin-bottom: 20px; font-weight: bold;">Contact Information</h2>
                  <p style="font-size: 1.1rem; color: #334155; margin-bottom: 15px;"><strong>Telephone Support:</strong> <a href="tel:+443304010019" style="color: #0d9488; text-decoration: none; font-weight: 600;">+44 (0) 330 401 0019</a></p>
                  <p style="font-size: 1.1rem; color: #334155; margin-bottom: 15px;"><strong>Email Support:</strong> <a href="mailto:support@senioreease.com" style="color: #0d9488; text-decoration: none; font-weight: 600;">support@senioreease.com</a></p>
                  <p style="font-size: 1.1rem; color: #334155; margin-bottom: 15px;"><strong>Business Address:</strong> SeniorEase, 14/2E Docklands Business Centre, 10-16 Tiller Road, London, E14 8PX</p>
                  <p style="font-size: 1.1rem; color: #334155; margin-bottom: 0;"><strong>Office Hours:</strong> Monday to Friday, 9:00 AM – 5:30 PM (UK Time, GMT/BST)</p>
                </div>
              </main>
              ${footerHTML}
            </div>
          `;
            }
            else if (normalizedPath === "/terms") {
                pageTitle = "Terms & Conditions | SeniorEase";
                pageDescription = "Please read these Terms & Conditions carefully before using the SeniorEase website or purchasing subscriptions.";
                staticHTML = `
            <div style="font-family: system-ui, -apple-system, sans-serif; color: #1e293b; background-color: #f8fafc; min-height: 100vh; display: flex; flex-direction: column;">
              ${getHeader("")}
              <main style="max-width: 800px; margin: 40px auto; padding: 0 20px; line-height: 1.7; flex: 1;">
                <h1 style="font-size: 2.8rem; font-weight: 800; color: #0f172a;">Terms & Conditions</h1>
                <div style="background: #f1f5f9; padding: 20px; border-radius: 12px; margin: 20px 0; border: 1px solid #e2e8f0;">
                  <p style="margin: 0;"><strong>Effective Date:</strong> 01 June 2026</p>
                  <p style="margin: 5px 0 0 0;"><strong>Company Name:</strong> SeniorEase</p>
                  <p style="margin: 5px 0 0 0;"><strong>Registered/Trading Address:</strong> 14/2E Docklands Business Centre, 10-16 Tiller Road, London, E14 8PX</p>
                  <p style="margin: 5px 0 0 0;"><strong>Contact:</strong> support@senioreease.com | +44 (0) 330 401 0019</p>
                </div>
                <p>These Terms & Conditions ("Terms") govern your access to and use of the SeniorEase website (senioreease.com) and the digital technology learning and support services we provide ("Services"). By registering for an account, booking a session, or purchasing a subscription, you agree to be bound by these Terms. If you do not agree, please do not use our Services.</p>
                <h2>1. About Our Services</h2>
                <p>SeniorEase is a Software as a Service (SaaS) platform providing digital technology education and support for older adults in the United Kingdom, including but not limited to:</p>
                <ul>
                  <li>Smartphone, tablet, and computer tutoring</li>
                  <li>Guidance on messaging, video calling, and email</li>
                  <li>Scam and fraud awareness training</li>
                  <li>Progress updates shared with a nominated family member or carer (where authorized by the customer)</li>
                </ul>
                <p>SeniorEase provides educational and support guidance only. We are not a healthcare, medical, or care provider, and our Services do not constitute medical, legal, or financial advice.</p>
                <h2>2. Eligibility and Accounts</h2>
                <ul>
                  <li>You must be 18 years or older to create an account and enter into a subscription on behalf of yourself or a family member.</li>
                  <li>You are responsible for providing accurate registration information and for maintaining the confidentiality of your account credentials.</li>
                  <li>Where a subscription is purchased by a family member on behalf of a senior relative, the purchasing party confirms they have the authority and consent of the person receiving the Service to share relevant personal information and training progress.</li>
                </ul>
                <h2>3. Subscription Plans and Payment</h2>
                <ul>
                  <li>Current pricing plans are published on our Pricing page and form part of these Terms.</li>
                  <li>Payments are processed securely through Stripe. SeniorEase does not store full payment card details.</li>
                  <li>Subscriptions are billed monthly and renew automatically at the end of each monthly billing period unless cancelled in accordance with our Refund & Cancellation Policy. There are no minimum-term lock-in contracts or cancellation fees.</li>
                  <li>We reserve the right to change subscription pricing with at least 30 days' written notice before the change takes effect for existing subscribers.</li>
                </ul>
                <h2>4. Cancellations and Refunds</h2>
                <p>You may cancel your subscription at any time through your My Account dashboard, by emailing support@senioreease.com, or by calling +44 (0) 330 401 0019, with zero cancellation fees. Unless you are exercising your 14-day statutory cooling-off right, cancellations take effect at the end of your current paid billing period—you retain full access until that date, and no further recurring payments will be taken afterward. Full cancellation and refund terms are set out in our separate Refund & Cancellation Policy, which forms part of these Terms.</p>
                <h2>5. Customer Responsibilities</h2>
                <p>You agree to:</p>
                <ul>
                  <li>Provide a safe and reasonable environment for any in-person or remote support sessions.</li>
                  <li>Use the Services for lawful, personal, non-commercial purposes only.</li>
                  <li>Not share account access with individuals outside your household without our consent.</li>
                </ul>
                <h2>6. Family Notifications</h2>
                <p>Where enabled, SeniorEase may share training logs and learning progress with a nominated family member or carer, solely for the purpose of providing reassurance and support. This feature requires the explicit consent of the senior customer and can be switched off at any time by contacting support@senioreease.com.</p>
                <h2>7. Limitation of Liability</h2>
                <ul>
                  <li>SeniorEase provides technology education and guidance on a reasonable-skill-and-care basis but does not guarantee specific outcomes (e.g. complete elimination of scam risk).</li>
                  <li>To the fullest extent permitted by law, SeniorEase's total liability for any claim arising from the Services is limited to the amount paid by the customer in the 12 months preceding the claim.</li>
                  <li>Nothing in these Terms excludes or limits liability for death or personal injury caused by negligence, fraud, or any other liability that cannot be excluded under UK law.</li>
                </ul>
                <h2>8. Data Protection</h2>
                <p>Your personal data is handled in accordance with our Privacy Policy and applicable UK GDPR / Data Protection Act 2018 requirements.</p>
                <h2>9. Termination</h2>
                <p>We may suspend or terminate an account where these Terms are breached, where payment fails and is not resolved within a reasonable period, or where continued provision of the Service is not reasonably possible.</p>
                <h2>10. Changes to These Terms</h2>
                <p>We may update these Terms from time to time. Material changes will be notified by email or via the website at least 14 days before they take effect.</p>
                <h2>11. Governing Law</h2>
                <p>These Terms are governed by the laws of England and Wales. Any disputes will be subject to the exclusive jurisdiction of the courts of England and Wales.</p>
                <h2>12. Intellectual Property</h2>
                <p>All website content, logos, branding, software, graphics, text, and training materials are owned by or licensed to SeniorEase and are protected by applicable intellectual property laws. You may not copy, reproduce, distribute, or modify any content without our prior written permission.</p>
                <h2>13. Contact Us</h2>
                <p>Questions about these Terms can be sent to:<br /><strong>Email:</strong> support@senioreease.com<br /><strong>Phone:</strong> +44 (0) 330 401 0019<br /><strong>Address:</strong> SeniorEase, 14/2E Docklands Business Centre, 10-16 Tiller Road, London, E14 8PX</p>
              </main>
              ${footerHTML}
            </div>
          `;
            }
            else if (normalizedPath === "/privacy") {
                pageTitle = "Privacy Policy | SeniorEase";
                pageDescription = "SeniorEase respects your privacy. Read our UK GDPR compliant policy on how we collect, use, store, protect, and share your personal data securely.";
                staticHTML = `
            <div style="font-family: system-ui, -apple-system, sans-serif; color: #1e293b; background-color: #f8fafc; min-height: 100vh; display: flex; flex-direction: column;">
              ${getHeader("")}
              <main style="max-width: 800px; margin: 40px auto; padding: 0 20px; line-height: 1.7; flex: 1;">
                <h1 style="font-size: 2.8rem; font-weight: 800; color: #0f172a;">Privacy Policy</h1>
                <div style="background: #f1f5f9; padding: 20px; border-radius: 12px; margin: 20px 0; border: 1px solid #e2e8f0;">
                  <p style="margin: 0;"><strong>Effective Date:</strong> 01 June 2026</p>
                  <p style="margin: 5px 0 0 0;"><strong>Website:</strong> https://www.senioreease.com</p>
                  <p style="margin: 5px 0 0 0;"><strong>Company Name:</strong> SeniorEase</p>
                  <p style="margin: 5px 0 0 0;"><strong>Email:</strong> privacy@senioreease.com</p>
                  <p style="margin: 5px 0 0 0;"><strong>Telephone:</strong> +44 (0) 330 401 0019</p>
                </div>
                <p>SeniorEase respects your privacy and is committed to protecting your personal information. This Privacy Policy explains how we collect, use, store, protect, and share your personal data when you visit our website, create an account, purchase a subscription, receive digital training or support from us, or contact our support team.</p>
                <p>This policy applies to all users of senioreease.com and our associated Services, and is written to comply with the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018.</p>
                <h2>1. Information We Collect</h2>
                <p>We only collect the minimum information necessary to provide secure, reliable support. This includes:</p>
                <ul>
                  <li><strong>Identity data:</strong> name, date of birth (where relevant for account verification)</li>
                  <li><strong>Contact data:</strong> phone number, email address, postal address</li>
                  <li><strong>Billing data:</strong> processed securely via Stripe; SeniorEase does not store full card numbers</li>
                  <li><strong>Support and training data:</strong> session notes, learning progress, and topics covered during tutoring sessions</li>
                  <li><strong>Family/carer data:</strong> where a family member sets up or manages an account on behalf of a senior relative, we collect that family member's contact details for billing and notification purposes</li>
                  <li><strong>Technical data:</strong> IP address, browser type, and device information collected automatically via our website</li>
                </ul>
                <h2>2. How We Use Your Information</h2>
                <p>We use your personal data to:</p>
                <ul>
                  <li>Provide and manage your subscription and support sessions</li>
                  <li>Process payments securely through Stripe</li>
                  <li>Send appointment reminders, service updates, and (where consented) family progress notifications</li>
                  <li>Respond to support requests and enquiries</li>
                  <li>Improve our Services and website</li>
                  <li>Comply with legal and regulatory obligations</li>
                </ul>
                <h2>3. Legal Basis for Processing</h2>
                <p>Under UK GDPR, we rely on the following legal bases:</p>
                <ul>
                  <li><strong>Contract:</strong> processing necessary to deliver the Services you've subscribed to</li>
                  <li><strong>Consent:</strong> where you (or the account holder) opt in to family progress notifications or marketing communications</li>
                  <li><strong>Legitimate interests:</strong> to improve our Services, prevent fraud, and maintain the security of our systems</li>
                  <li><strong>Legal obligation:</strong> where we must retain records for tax, accounting, or regulatory purposes</li>
                </ul>
                <p>You may withdraw consent at any time by contacting privacy@senioreease.com; this will not affect the lawfulness of processing carried out before withdrawal.</p>
                <h2>4. Family and Carer Notifications</h2>
                <p>Where enabled, we share training progress and session summaries with a nominated family member or carer. This is only done with the explicit, informed consent of the senior customer at the time of sign-up; and limited to training/session summaries — not full session content or sensitive personal disclosures. This feature can be switched off at any time by contacting privacy@senioreease.com.</p>
                <h2>5. Sharing Your Information</h2>
                <p>We do not sell your personal data. We share information only with:</p>
                <ul>
                  <li><strong>Stripe (payment processing)</strong> — see Stripe's own privacy policy at stripe.com/privacy</li>
                  <li><strong>Service delivery partners</strong> (e.g. scheduling, email/SMS notification providers) strictly as needed to deliver the Service</li>
                  <li><strong>Regulators or law enforcement</strong>, where required by law</li>
                </ul>
                <p>All third-party processors are required to handle your data securely and only for the purposes we specify.</p>
                <h2>6. International Data Transfers</h2>
                <p>Some of our service providers (including Stripe) may process data outside the UK. Where this occurs, we ensure appropriate safeguards are in place, such as Standard Contractual Clauses or an equivalent adequacy mechanism recognised under UK GDPR.</p>
                <h2>7. Data Retention</h2>
                <p>We retain personal data only for as long as necessary to provide the Services and meet legal obligations:</p>
                <ul>
                  <li><strong>Active account data:</strong> retained for the duration of your subscription</li>
                  <li><strong>Billing records:</strong> retained for 6 years to meet UK tax and accounting requirements</li>
                  <li><strong>Closed account data:</strong> deleted or anonymised within 12 months of account closure, unless a longer retention period is required by law</li>
                </ul>
                <h2>8. Your Rights</h2>
                <p>Under UK GDPR, you have the right to access the personal data we hold about you, request correction of inaccurate data, request erasure of your data ("right to be forgotten"), object to or restrict certain processing, request data portability, withdraw consent at any time, or lodge a complaint with the Information Commissioner's Office (ICO) at ico.org.uk if you believe your data has been mishandled.</p>
                <p>To exercise any of these rights, contact privacy@senioreease.com. We aim to respond within one month, as required by law.</p>
                <h2>9. Cookies</h2>
                <p>Our website does not use advertising or third-party analytics tracking cookies. We only use strictly necessary browser storage (such as Firebase authentication tokens in IndexedDB/localStorage) to keep your My Account session working, plus strictly necessary security cookies set by Stripe when you open hosted invoice or payment pages. You can control or clear cookies and site data through your browser settings. For full details, please read our <a href="/cookies" style="color: #0d9488; text-decoration: none; font-weight: 600;">Cookie Policy</a>.</p>
                <h2>10. Children's Privacy</h2>
                <p>Our Services are intended for adult users. We do not knowingly collect personal data from individuals under 18. Where a family member manages an account on behalf of a senior relative, only the necessary contact and billing details of the managing adult are collected.</p>
                <h2>11. Data Security</h2>
                <p>We use appropriate technical and organisational measures — including encrypted payment processing via Stripe and access controls on internal systems — to protect your personal data against unauthorised access, loss, or misuse.</p>
                <h2>12. Changes to This Policy</h2>
                <p>We may update this Privacy Policy from time to time. Material changes will be notified by email or via a notice on our website at least 14 days before they take effect. The "Effective Date" at the top of this page will always reflect the latest version.</p>
                <h2>13. Contact Us</h2>
                <p>If you have any questions about this Privacy Policy or how we handle your data:<br /><strong>Email:</strong> privacy@senioreease.com<br /><strong>Phone:</strong> +44 (0) 330 401 0019<br /><strong>Address:</strong> SeniorEase, 14/2E Docklands Business Centre, 10-16 Tiller Road, London, E14 8PX</p>
                <p>You may also contact the ICO directly at ico.org.uk if you are not satisfied with our response.</p>
              </main>
              ${footerHTML}
            </div>
          `;
            }
            else if (normalizedPath === "/refund") {
                pageTitle = "Refund & Cancellation Policy | SeniorEase";
                pageDescription = "Learn about our clear refund and subscription cancellation policies. Cancel anytime with ease.";
                staticHTML = `
            <div style="font-family: system-ui, -apple-system, sans-serif; color: #1e293b; background-color: #f8fafc; min-height: 100vh; display: flex; flex-direction: column;">
              ${getHeader("")}
              <main style="max-width: 800px; margin: 40px auto; padding: 0 20px; line-height: 1.7; flex: 1;">
                <h1 style="font-size: 2.8rem; font-weight: 800; color: #0f172a;">Refund & Cancellation Policy</h1>
                <div style="background: #f1f5f9; padding: 20px; border-radius: 12px; margin: 20px 0; border: 1px solid #e2e8f0;">
                  <p style="margin: 0;"><strong>Effective Date:</strong> 01 June 2026</p>
                  <p style="margin: 5px 0 0 0;"><strong>Company Name:</strong> SeniorEase</p>
                  <p style="margin: 5px 0 0 0;"><strong>Email:</strong> support@senioreease.com</p>
                </div>
                <h2>1. Free Introductory Call</h2>
                <p>Our free introductory call carries no charge and no obligation to continue. No refund is applicable as no payment is taken.</p>
                <h2>2. Cancelling a Subscription</h2>
                <ul>
                  <li>You may cancel your subscription at any time by logging into your My Account dashboard, emailing support@senioreease.com, or calling +44 (0) 330 401 0019.</li>
                  <li>Cancellations are confirmed promptly and take effect at the end of your current paid billing period. You will continue to have full access to your Services until that date. When you cancel your SeniorEase subscription, we will stop future subscription billing and recurring payment collections in accordance with your cancellation date. Your existing Direct Debit mandate may remain active unless separately cancelled. No further subscription payments will be collected after your cancellation takes effect.</li>
                  <li><strong>Cancelling at your bank vs cancelling with SeniorEase:</strong> Cancelling a Direct Debit instruction directly with your bank stops future bank collections immediately under UK banking rules, but does not automatically notify SeniorEase — please cancel through SeniorEase directly as well so your membership ends cleanly.</li>
                  <li>SeniorEase operates on flexible month-to-month plans with no minimum-term lock-in contracts and no cancellation fees.</li>
                </ul>
                <h2>3. Cooling-Off Period (Right to Cancel)</h2>
                <p>In line with the UK Consumer Contracts Regulations 2013, if you are a consumer purchasing a subscription remotely (e.g. online or by phone), you have the right to cancel within <strong>14 days</strong> of your purchase for a full refund, provided the Service has not been fully delivered within that period with your express consent to begin immediately.</p>
                <ul>
                  <li>If you request that support begins immediately within the 14-day window and later cancel, we may deduct a reasonable amount reflecting the sessions or support already provided.</li>
                  <li>To exercise this right, contact us at support@senioreease.com within 14 days of purchase.</li>
                </ul>
                <h2>4. Refunds Outside the Cooling-Off Period</h2>
                <p>After the 14-day cooling-off period, subscription fees are generally non-refundable for the current billing period, except in the following cases:</p>
                <ul>
                  <li><strong>Service unavailability:</strong> If we are unable to deliver a scheduled session and cannot offer a reasonable rescheduled alternative, the missed session will be refunded or credited.</li>
                  <li><strong>Billing error:</strong> If you are charged in error (e.g. duplicate charge, incorrect amount), the error will be corrected and refunded in full within 10 business days of confirmation.</li>
                  <li><strong>Exceptional circumstances:</strong> Refund requests due to bereavement, hospitalisation, or a change in the customer's care needs will be considered on a case-by-case basis and handled sensitively.</li>
                </ul>
                <h2>5. How Refunds Are Processed</h2>
                <ul>
                  <li>Approved refunds are returned to the original payment method via Stripe.</li>
                  <li>Refunds are typically processed within 5–10 business days, though your bank or card issuer may take longer to reflect the refund.</li>
                </ul>
                <h2>6. Family/Third-Party Purchasers</h2>
                <p>Where a subscription is purchased by a family member on behalf of a senior relative, refund and cancellation requests may be made by either the purchaser or the service recipient, provided identity can be reasonably confirmed.</p>
                <h2>7. Disputing a Charge</h2>
                <p>If you believe a charge is incorrect, please contact us first at support@senioreease.com before raising a dispute with your bank or card provider — most issues can be resolved directly and more quickly this way. We aim to acknowledge all billing queries within 2 business days.</p>
                <h2>8. Changes to This Policy</h2>
                <p>We may update this policy from time to time. Any changes will be posted on this page with a revised effective date, and material changes affecting existing subscribers will be communicated by email at least 14 days in advance.</p>
              </main>
              ${footerHTML}
            </div>
          `;
            }
            else if (normalizedPath === "/sla") {
                pageTitle = "Service Level Agreement (SLA) | SeniorEase";
                pageDescription = "Read our Service Level Agreement outlining support response times, service availability commitments, and our dedicated customer support guidelines.";
                staticHTML = `
            <div style="font-family: system-ui, -apple-system, sans-serif; color: #1e293b; background-color: #f8fafc; min-height: 100vh; display: flex; flex-direction: column;">
              ${getHeader("")}
              <main style="max-width: 800px; margin: 40px auto; padding: 0 20px; line-height: 1.7; flex: 1;">
                <h1 style="font-size: 2.8rem; font-weight: 800; color: #0f172a;">Service Level Agreement (SLA)</h1>
                <div style="background: #f1f5f9; padding: 20px; border-radius: 12px; margin: 20px 0; border: 1px solid #e2e8f0;">
                  <p style="margin: 0;"><strong>Effective Date:</strong> 01 June 2026</p>
                  <p style="margin: 5px 0 0 0;"><strong>Website:</strong> https://www.senioreease.com</p>
                  <p style="margin: 5px 0 0 0;"><strong>Company Name:</strong> SeniorEase</p>
                  <p style="margin: 5px 0 0 0;"><strong>Email:</strong> support@senioreease.com</p>
                  <p style="margin: 5px 0 0 0;"><strong>Telephone:</strong> +44 (0) 330 401 0019</p>
                </div>
                <h2>1. Introduction</h2>
                <p>This Service Level Agreement ("SLA") explains the level of service customers can reasonably expect from SeniorEase. It outlines the services we provide, the scope of our support, our standard support hours, how quickly we respond to enquiries and issues, what happens if we don't meet these standards, and what falls outside the scope of this SLA. This SLA forms part of, and should be read alongside, our Terms &amp; Conditions.</p>
                <h2>2. Services Covered</h2>
                <p>This SLA applies to all SeniorEase subscription plans and covers:</p>
                <ul>
                  <li><strong>Scheduled one-to-one tutoring sessions</strong> (smartphone, tablet, and computer support)</li>
                  <li><strong>Scam and fraud awareness training</strong></li>
                  <li><strong>General customer support</strong> via phone and email</li>
                  <li><strong>Family progress notifications</strong> (where enabled)</li>
                </ul>
                <h2>3. Support Hours</h2>
                <ul>
                  <li><strong>Standard support hours:</strong> Monday to Friday, 9:00 AM – 5:30 PM (UK Time, GMT/BST)</li>
                  <li>Support requests received outside these hours will be addressed on the next business day.</li>
                  <li>Scheduled tutoring sessions may be booked within standard support hours, subject to availability.</li>
                </ul>
                <h2>4. Response Times</h2>
                <ul>
                  <li><strong>General enquiry (email/phone):</strong> Within 1 business day</li>
                  <li><strong>Support request:</strong> Within 1 business day</li>
                  <li><strong>Urgent/safety-related concern (e.g. suspected scam in progress):</strong> Within 4 business hours</li>
                  <li><strong>Booking or rescheduling request:</strong> Within 1 business day</li>
                </ul>
                <p><em>These are target response times, not guaranteed resolution times — some issues may take longer to fully resolve depending on complexity.</em></p>
                <h2>5. Session Scheduling and Rescheduling</h2>
                <ul>
                  <li>Sessions should be rescheduled or cancelled with at least 24 hours' notice where possible.</li>
                  <li>If SeniorEase needs to reschedule a confirmed session, we will notify the customer as early as possible and offer the next available alternative slot at no extra cost.</li>
                  <li>Repeated late cancellations (less than 2 hours' notice) by the customer may be treated as a completed session, in line with our Refund &amp; Cancellation Policy.</li>
                </ul>
                <h2>6. Platform Availability</h2>
                <p>Where SeniorEase provides access to an online account portal or app, we aim for at least 99% monthly uptime, excluding scheduled maintenance windows (which will be communicated in advance where possible).</p>
                <h2>7. What This SLA Does Not Cover</h2>
                <p>This SLA does not guarantee or cover: faults or limitations of the customer's own device, software, or internet connection; issues arising from third-party apps or services outside SeniorEase's control (e.g. WhatsApp, Zoom, the customer's email provider); complete prevention of scams or fraud — we provide training and guidance, not a guarantee of outcome; delays caused by circumstances outside our reasonable control (e.g. network outages, extreme weather).</p>
                <h2>8. Escalation Process</h2>
                <p>If a customer is not satisfied with the resolution of a support request:<br />
                1. Contact support@senioreease.com referencing the original request.<br />
                2. If unresolved within 5 business days, the matter will be escalated to a senior member of the support team for review.<br />
                3. If still unresolved, the customer may raise the matter formally in writing, and SeniorEase will respond with a final position within 10 business days.</p>
                <h2>9. Remedies for Missed Commitments</h2>
                <p>Where SeniorEase fails to meet the response times or scheduling commitments set out in this SLA: the customer may request a complimentary make-up session, or a pro-rated credit against their next billing cycle, at SeniorEase's discretion, reflecting the missed service.</p>
                <h2>10. Reviews and Changes to This SLA</h2>
                <p>This SLA is reviewed periodically and may be updated to reflect changes in our Services. Material changes will be communicated to active subscribers by email at least 14 days before they take effect.</p>
                <h2>11. Contact Us</h2>
                <p><strong>Email:</strong> support@senioreease.com<br /><strong>Phone:</strong> +44 (0) 330 401 0019<br /><strong>Address:</strong> SeniorEase, 14/2E Docklands Business Centre, 10-16 Tiller Road, London, E14 8PX</p>
              </main>
              ${footerHTML}
            </div>
          `;
            }
            else if (normalizedPath === "/disclaimer") {
                pageTitle = "Disclaimer | SeniorEase";
                pageDescription = "Important legal disclosures and disclaimers regarding SeniorEase subscriptions, educational materials, and third-party device guidance.";
                staticHTML = `
            <div style="font-family: system-ui, -apple-system, sans-serif; color: #1e293b; background-color: #f8fafc; min-height: 100vh; display: flex; flex-direction: column;">
              ${getHeader("")}
              <main style="max-width: 800px; margin: 40px auto; padding: 0 20px; line-height: 1.7; flex: 1;">
                <h1 style="font-size: 2.8rem; font-weight: 800; color: #0f172a;">Disclaimer</h1>
                <p style="font-size: 1.1rem; color: #475569;">This Disclaimer explains the scope and limitations of the services provided by SeniorEase.</p>
                <div style="background: #f1f5f9; padding: 20px; border-radius: 12px; margin: 20px 0; border: 1px solid #e2e8f0;">
                  <p style="margin: 0;"><strong>Effective Date:</strong> 01 June 2026</p>
                  <p style="margin: 5px 0 0 0;"><strong>Company Name:</strong> SeniorEase</p>
                  <p style="margin: 5px 0 0 0;"><strong>Website:</strong> https://www.senioreease.com</p>
                  <p style="margin: 5px 0 0 0;"><strong>Email:</strong> support@senioreease.com</p>
                  <p style="margin: 5px 0 0 0;"><strong>Telephone:</strong> +44 (0) 330 401 0019</p>
                </div>
                <h2>1. Introduction & Brand Identity Notice</h2>
                <p>SeniorEase (senioreease.com) is an independent UK digital technology learning and support SaaS service for older adults.</p>
                <ul>
                  <li>We are not affiliated with any senior living provider, residential care home, or property discovery platform, including any similarly named business or service operating under the "SeniorEase" name elsewhere.</li>
                  <li>We are not part of, endorsed by, or affiliated with the NHS, any NHS trust, or any other public healthcare body. Any reference to health, wellbeing, or safeguarding standards on our website reflects our own internal practices, not a formal certification, partnership, or endorsement.</li>
                </ul>
                <p style="background: #fffbeb; padding: 15px; border-radius: 8px; border: 1px solid #fde68a; color: #78350f;">If you believe you have reached this page in error while looking for a different organisation, please contact us and we will do our best to point you in the right direction.</p>
                <h2>2. No Professional, Medical, Legal, or Financial Advice</h2>
                <p>SeniorEase provides general digital technology education and support only. Nothing on our website or delivered during a support session constitutes:</p>
                <ul>
                  <li>Medical or health advice</li>
                  <li>Legal advice</li>
                  <li>Financial or investment advice</li>
                  <li>Formal social care or safeguarding assessment</li>
                </ul>
                <p>If you require advice in any of these areas, please consult a qualified, regulated professional or relevant statutory body.</p>
                <h2>3. No Guaranteed Outcomes</h2>
                <p>While we provide training in scam and fraud awareness, digital literacy, and safe technology use:</p>
                <ul>
                  <li>We cannot guarantee that a customer will avoid scams, fraud, or unwanted contact after completing our training.</li>
                  <li>Learning outcomes vary between individuals, and we cannot guarantee a specific level of digital proficiency will be reached within any given timeframe.</li>
                  <li>Our guidance reflects best practice and common scam patterns known to us at the time of training, which may not cover every emerging threat.</li>
                </ul>
                <h2>4. Third-Party Services and Platforms</h2>
                <p>Our support sessions may reference or make use of third-party platforms such as WhatsApp, Zoom, FaceTime, or various email providers. SeniorEase:</p>
                <ul>
                  <li>Does not own, operate, or control these third-party platforms.</li>
                  <li>Is not responsible for their availability, functionality, security practices, or any changes they make to their services.</li>
                  <li>Recommends customers refer to each platform's own terms and privacy policy for details on how their data is handled.</li>
                </ul>
                <h2>5. Accuracy of Information</h2>
                <p>We take reasonable care to ensure the information provided on our website and during support sessions is accurate and up to date. However:</p>
                <ul>
                  <li>Technology, scams, and platform features change frequently, and some information may become outdated between updates.</li>
                  <li>We do not warrant that all content is complete, current, or error-free, and recommend verifying critical information (e.g. current scam trends) through official sources such as Action Fraud or your bank.</li>
                </ul>
                <h2>6. Limitation of Liability</h2>
                <p>This Disclaimer should be read alongside our Terms & Conditions, which sets out the full limitation of liability applicable to our Services. To the fullest extent permitted by law, SeniorEase accepts no liability for losses arising from reliance on general guidance provided through our Services, except where such liability cannot be excluded under UK law (e.g. death, personal injury, or fraud caused by our negligence).</p>
                <h2>7. Changes to This Disclaimer</h2>
                <p>We may update this Disclaimer from time to time to reflect changes in our Services or applicable law. The "Effective Date" above will always reflect the most recent version.</p>
                <h2>8. Contact Us</h2>
                <p><strong>Email:</strong> support@senioreease.com<br /><strong>Phone:</strong> +44 (0) 330 401 0019<br /><strong>Address:</strong> SeniorEase, 14/2E Docklands Business Centre, 10-16 Tiller Road, London, E14 8PX</p>
              </main>
              ${footerHTML}
            </div>
          `;
            }
            else if (normalizedPath === "/gdpr") {
                pageTitle = "GDPR Compliance | SeniorEase";
                pageDescription = "Summary of how SeniorEase complies with the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018.";
                staticHTML = `
            <div style="font-family: system-ui, -apple-system, sans-serif; color: #1e293b; background-color: #f8fafc; min-height: 100vh; display: flex; flex-direction: column;">
              ${getHeader("")}
              <main style="max-width: 800px; margin: 40px auto; padding: 0 20px; line-height: 1.7; flex: 1;">
                <h1 style="font-size: 2.8rem; font-weight: 800; color: #0f172a;">GDPR Compliance</h1>
                <div style="background: #f1f5f9; padding: 20px; border-radius: 12px; margin: 20px 0; border: 1px solid #e2e8f0;">
                  <p style="margin: 0;"><strong>Effective Date:</strong> 01 June 2026</p>
                  <p style="margin: 5px 0 0 0;"><strong>Company Name:</strong> SeniorEase</p>
                  <p style="margin: 5px 0 0 0;"><strong>Website:</strong> https://www.senioreease.com</p>
                  <p style="margin: 5px 0 0 0;"><strong>Email:</strong> privacy@senioreease.com</p>
                  <p style="margin: 5px 0 0 0;"><strong>Telephone:</strong> +44 (0) 330 401 0019</p>
                </div>
                <p style="font-size: 1.1rem; color: #475569;">This page summarises how SeniorEase complies with the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018. For the full legal detail on what we collect, why, and how, please see our <a href="/privacy" style="color: #0d9488; text-decoration: none; font-weight: 600;">Privacy Policy</a>.</p>
                <h2>1. Our Approach</h2>
                <p>SeniorEase takes data protection seriously, particularly given the nature of our customers. We are guided by the core principles of UK GDPR: we collect only what we need, we're clear about why we need it, we keep it secure, and we give you control over it.</p>
                <h2>2. What This Means in Practice</h2>
                <ul>
                  <li><strong>Minimal data collection</strong> — we only collect the information required to deliver our Services (see our Privacy Policy for the full list).</li>
                  <li><strong>Clear consent</strong> — where we rely on your consent (for example, sharing training progress with a family member), you can withdraw it at any time.</li>
                  <li><strong>Secure payment handling</strong> — all billing is processed via Stripe; we do not store full card details ourselves.</li>
                  <li><strong>Data retention limits</strong> — we don't keep your data longer than necessary, and closed accounts are deleted or anonymised in line with our published retention periods.</li>
                  <li><strong>Your rights are respected</strong> — access, correction, erasure, portability, and objection requests are handled promptly by our team.</li>
                </ul>
                <h2>3. Data Protection Contact</h2>
                <p>For any question about how your data is handled, or to exercise your rights under UK GDPR:</p>
                <p><strong>Email:</strong> privacy@senioreease.com<br /><strong>Phone:</strong> +44 (0) 330 401 0019</p>
                <p>We aim to acknowledge data protection queries within 5 business days and resolve formal requests within one calendar month, as required by law.</p>
                <h2>4. Your Right to Complain</h2>
                <p>If you're ever unhappy with how we've handled your personal data, we'd like the chance to put it right directly — but you also have the right to complain to the UK's independent regulator:</p>
                <p><strong>Information Commissioner's Office (ICO)</strong><br />Website: ico.org.uk<br />Telephone: 0303 123 1113</p>
                <h2>5. Where to Find the Full Detail</h2>
                <p>This page is a summary for quick reference. The complete, legally detailed account of our data processing — including legal basis, international transfers, retention periods, and third-party processors — is set out in our <a href="/privacy" style="color: #0d9488; text-decoration: none; font-weight: 600;">Privacy Policy</a>.</p>
              </main>
              ${footerHTML}
            </div>
          `;
            }
            else if (normalizedPath === "/nhs-standards") {
                pageTitle = "Our Standards & Commitment | SeniorEase";
                pageDescription = "Read our commitment to accessibility, privacy, safeguarding, and good practice for senior citizens across the United Kingdom.";
                staticHTML = `
            <div style="font-family: system-ui, -apple-system, sans-serif; color: #1e293b; background-color: #f8fafc; min-height: 100vh; display: flex; flex-direction: column;">
              ${getHeader("")}
              <main style="max-width: 800px; margin: 40px auto; padding: 0 20px; line-height: 1.7; flex: 1;">
                <h1 style="font-size: 2.8rem; font-weight: 800; color: #0f172a;">Our Standards</h1>
                <div style="background: #f1f5f9; padding: 20px; border-radius: 12px; margin: 20px 0; border: 1px solid #e2e8f0;">
                  <p style="margin: 0; font-size: 1.1rem;"><strong>Commitment to Accessibility, Privacy and Good Practice</strong></p>
                  <p style="margin: 8px 0 0 0;"><strong>Effective Date:</strong> 01 June 2026</p>
                  <p style="margin: 5px 0 0 0;"><strong>Website:</strong> https://www.senioreease.com</p>
                  <p style="margin: 5px 0 0 0;"><strong>Company Name:</strong> SeniorEase</p>
                  <p style="margin: 5px 0 0 0;"><strong>Email:</strong> support@senioreease.com</p>
                  <p style="margin: 5px 0 0 0;"><strong>Telephone:</strong> +44 (0) 330 401 0019</p>
                </div>
                <div style="background: #fffbeb; padding: 15px 20px; border-radius: 12px; border: 1px solid #fde68a; color: #78350f; margin-bottom: 25px;">
                  <p style="margin: 0;"><strong>Important:</strong> SeniorEase is an independent, privately operated digital technology support service. We are not part of, endorsed by, or affiliated with the NHS, any NHS trust, or any other public healthcare body. Any reference to health, wellbeing, or safeguarding on this page reflects our own internal standards and good practice, not a formal certification or partnership.</p>
                </div>
                <h2>1. Our Commitment</h2>
                <p>At SeniorEase, we are committed to providing a safe, accessible, and user-friendly digital education and subscription service for senior citizens across the United Kingdom. Our services are designed around the principles of accessibility, privacy, transparency, and continuous improvement. We aim to help older adults use everyday technology with greater confidence through clear guidance provided by our trained support team.</p>
                <h2>2. Accessibility Standards</h2>
                <p>We design our website, communications, and training materials with accessibility in mind, including:</p>
                <ul>
                  <li>Clear, plain-English guidance suitable for beginners and those with limited digital experience</li>
                  <li>Large, legible text and high-contrast design where possible</li>
                  <li>Patient, jargon-free verbal explanations during support sessions</li>
                  <li>Flexibility to accommodate hearing, vision, or mobility considerations on request</li>
                </ul>
                <p>We welcome feedback on how we can make our Services more accessible — contact support@senioreease.com with any suggestions.</p>
                <h2>3. Safeguarding and Vulnerable Adults</h2>
                <p>We recognise that many of our customers may be vulnerable due to age, isolation, or unfamiliarity with technology. Because of this:</p>
                <ul>
                  <li>All support staff receive training on safeguarding awareness and respectful, patient communication with older adults.</li>
                  <li>We do not pressure customers into purchases, upgrades, or decisions during support sessions.</li>
                  <li>Where a customer discloses signs of financial abuse, scam victimisation, or safeguarding concerns, our team follows an internal escalation process and, where appropriate, signposts the customer to relevant support organisations (such as Action Fraud, Age UK, or the customer's GP or local authority safeguarding team).</li>
                  <li>SeniorEase is not a substitute for statutory health, social care, or safeguarding services.</li>
                </ul>
                <h2>4. Privacy and Data Handling</h2>
                <p>Our approach to personal data is governed by our full Privacy Policy, which explains what we collect, why, and your rights under UK GDPR.</p>
                <h2>5. Staff Training and Conduct</h2>
                <ul>
                  <li>All support staff complete an induction covering our accessibility, safeguarding, and privacy standards before working with customers.</li>
                  <li>Staff conduct is expected to reflect patience, respect, and clarity at all times, particularly given the nature of our customer base.</li>
                </ul>
                <h2>6. Continuous Improvement</h2>
                <p>We review our practices periodically, incorporating customer feedback, to ensure our Services remain safe, accessible, and appropriate for the people we support. Suggestions can be sent to support@senioreease.com at any time.</p>
                <h2>7. Contact Us</h2>
                <p><strong>Email:</strong> support@senioreease.com<br /><strong>Phone:</strong> +44 (0) 330 401 0019<br /><strong>Address:</strong> SeniorEase, 14/2E Docklands Business Centre, 10-16 Tiller Road, London, E14 8PX</p>
              </main>
              ${footerHTML}
            </div>
          `;
            }
            else if (normalizedPath === "/cookies") {
                pageTitle = "Cookie Policy | SeniorEase";
                pageDescription = "Read the SeniorEase Cookie Policy explaining the strictly necessary browser storage and payment cookies used on senioreease.com.";
                staticHTML = `
            <div style="font-family: system-ui, -apple-system, sans-serif; color: #1e293b; background-color: #f8fafc; min-height: 100vh; display: flex; flex-direction: column;">
              ${getHeader("")}
              <main style="max-width: 800px; margin: 40px auto; padding: 0 20px; line-height: 1.7; flex: 1;">
                <h1 style="font-size: 2.8rem; font-weight: 800; color: #0f172a;">Cookie Policy</h1>
                <div style="background: #f1f5f9; padding: 20px; border-radius: 12px; margin: 20px 0; border: 1px solid #e2e8f0;">
                  <p style="margin: 0;"><strong>Effective Date:</strong> 01 June 2026</p>
                  <p style="margin: 5px 0 0 0;"><strong>Website:</strong> https://www.senioreease.com</p>
                  <p style="margin: 5px 0 0 0;"><strong>Company Name:</strong> SeniorEase</p>
                  <p style="margin: 5px 0 0 0;"><strong>Email:</strong> privacy@senioreease.com</p>
                  <p style="margin: 5px 0 0 0;"><strong>Telephone:</strong> +44 (0) 330 401 0019</p>
                </div>
                <h2>1. What Are Cookies and Browser Storage?</h2>
                <p>Cookies are small text files placed on your computer, tablet, or smartphone when you visit a website. Modern websites also use built-in browser storage technologies (such as localStorage and IndexedDB) to remember your login session securely while you move between pages.</p>
                <h2>2. Technologies We Actually Use (Strictly Necessary Only)</h2>
                <p><strong>SeniorEase does not use advertising cookies, behavioural profiling, social media tracking pixels, or third-party marketing analytics tools (such as Google Analytics) on senioreease.com.</strong> We only use strictly necessary technologies required to deliver the features you request:</p>
                <ul>
                  <li><strong>Firebase Authentication &amp; Firestore (IndexedDB &amp; localStorage):</strong> Keeps customers securely signed into the My Account portal and loads subscription and support details.</li>
                  <li><strong>SeniorEase Admin Portal Session (localStorage):</strong> Used exclusively for authorised SeniorEase staff logging into the internal administration dashboard.</li>
                  <li><strong>Stripe Hosted Invoices &amp; Payment Pages (Stripe domain cookies):</strong> When you open an emailed invoice or pay via Stripe (card or Stripe Bacs Direct Debit), Stripe sets strictly necessary cookies for payment session integrity, security, and fraud prevention.</li>
                </ul>
                <h2>3. Third-Party Payment Processing (Stripe)</h2>
                <p>All subscription billing, invoice links, card payments, and Stripe Bacs Direct Debit mandates are processed securely by Stripe. For details about Stripe's payment security cookies, see <a href="https://stripe.com/privacy" style="color: #0d9488; text-decoration: none; font-weight: 600;">stripe.com/privacy</a>.</p>
                <h2>4. Why No Marketing Cookie Banner Is Shown</h2>
                <p>Under UK PECR and UK GDPR, consent banners apply to non-essential analytics or advertising cookies. Because senioreease.com only uses strictly necessary technical storage for authentication and requested payments, we do not place optional tracking cookies on your device.</p>
                <h2>5. Managing or Clearing Cookies &amp; Site Data</h2>
                <p>You can view, block, or delete cookies and site storage at any time in your browser settings. Please note that clearing site storage for senioreease.com will sign you out of My Account, and blocking Stripe security cookies may prevent hosted Stripe invoice and Direct Debit pages from completing safely.</p>
                <h2>6. More Information &amp; Contact Us</h2>
                <p>For full details on how we handle personal data, see our <a href="/privacy" style="color: #0d9488; text-decoration: none; font-weight: 600;">Privacy Policy</a>.<br /><strong>Email:</strong> privacy@senioreease.com<br /><strong>Phone:</strong> +44 (0) 330 401 0019<br /><strong>Address:</strong> SeniorEase, 14/2E Docklands Business Centre, 10-16 Tiller Road, London, E14 8PX</p>
              </main>
              ${footerHTML}
            </div>
          `;
            }
            // Dynamically replace the metadata & content
            let modifiedHtml = html;
            // 1. Replace title tag
            modifiedHtml = modifiedHtml.replace(/<title>.*?<\/title>/gi, `<title>${pageTitle}</title>`);
            // 2. Replace description tag if present
            modifiedHtml = modifiedHtml.replace(/<meta\s+name="description"\s+content=".*?"\s*\/?>/gi, `<meta name="description" content="${pageDescription}" />`);
            // 3. Replace og:title tag if present
            modifiedHtml = modifiedHtml.replace(/<meta\s+property="og:title"\s+content=".*?"\s*\/?>/gi, `<meta property="og:title" content="${pageTitle}" />`);
            // 4. Replace og:description tag if present
            modifiedHtml = modifiedHtml.replace(/<meta\s+property="og:description"\s+content=".*?"\s*\/?>/gi, `<meta property="og:description" content="${pageDescription}" />`);
            // 5. Replace og:url tag if present
            const fullUrl = `https://www.senioreease.com${normalizedPath === "/" ? "" : normalizedPath}`;
            modifiedHtml = modifiedHtml.replace(/<meta\s+property="og:url"\s+content=".*?"\s*\/?>/gi, `<meta property="og:url" content="${fullUrl}" />`);
            // 4. Inject static content inside <div id="root"></div>
            if (staticHTML) {
                modifiedHtml = modifiedHtml.replace(/<div\s+id=["']?root["']?\s*>\s*<\/div>/gi, `<div id="root">${staticHTML}</div>`);
            }
            if (vite) {
                try {
                    const transformedHtml = await vite.transformIndexHtml(req.url, modifiedHtml);
                    res.status(200).set({ "Content-Type": "text/html" }).send(transformedHtml);
                }
                catch (e) {
                    next(e);
                }
            }
            else {
                res.send(modifiedHtml);
            }
        });
    });
    // ── Error Handler ─────────────────────────────────────────────────────────
    app.use((err, req, res, next) => {
        console.error("[Express Error]", err);
        res.status(500).send("Internal Server Error");
    });
    app.listen(PORT, "0.0.0.0", () => {
        console.log(`✅ Server running on http://0.0.0.0:${PORT} [${process.env.NODE_ENV || "development"}]`);
    });
}
startServer();
