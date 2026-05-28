type BaseEmailTemplateInput = {
  preview: string;
  title: string;
  eyebrow?: string;
  body: string;
  summaryItems?: Array<{ label: string; value: string | null | undefined }>;
  actionLabel?: string;
  actionUrl?: string;
  footerNote?: string;
};

export function renderBaseEmail({
  preview,
  title,
  eyebrow = "Massoterapia Care",
  body,
  summaryItems = [],
  actionLabel,
  actionUrl,
  footerNote
}: BaseEmailTemplateInput) {
  const visibleSummary = summaryItems.filter((item) => item.value);

  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="x-apple-disable-message-reformatting">
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;padding:0;background:#f4ecdc;color:#302d29;font-family:Arial,Helvetica,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(preview)}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4ecdc;margin:0;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e7e6e3;box-shadow:0 18px 50px rgba(47,64,43,0.10);">
            <tr>
              <td style="background:#527447;padding:28px 32px;">
                <p style="margin:0;color:#e5efe2;font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:700;">${escapeHtml(eyebrow)}</p>
                <h1 style="margin:10px 0 0;color:#ffffff;font-size:26px;line-height:1.25;font-weight:700;">${escapeHtml(title)}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <p style="margin:0;color:#4d4943;font-size:16px;line-height:1.65;">${body}</p>
                ${
                  visibleSummary.length
                    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:24px;border-collapse:separate;border-spacing:0 10px;">
                        ${visibleSummary
                          .map(
                            (item) => `<tr>
                              <td style="padding:14px 16px;background:#f7f7f6;border-radius:10px;border:1px solid #e7e6e3;">
                                <p style="margin:0 0 4px;color:#7d786e;font-size:12px;text-transform:uppercase;letter-spacing:1px;font-weight:700;">${escapeHtml(item.label)}</p>
                                <p style="margin:0;color:#302d29;font-size:15px;line-height:1.45;font-weight:600;">${escapeHtml(String(item.value))}</p>
                              </td>
                            </tr>`
                          )
                          .join("")}
                      </table>`
                    : ""
                }
                ${
                  actionLabel && actionUrl
                    ? `<table role="presentation" cellspacing="0" cellpadding="0" style="margin-top:28px;">
                        <tr>
                          <td style="border-radius:10px;background:#527447;">
                            <a href="${escapeAttribute(actionUrl)}" target="_blank" style="display:inline-block;padding:14px 22px;color:#ffffff;text-decoration:none;font-size:15px;font-weight:700;">${escapeHtml(actionLabel)}</a>
                          </td>
                        </tr>
                      </table>`
                    : ""
                }
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px;background:#fbf8f2;border-top:1px solid #e7e6e3;">
                <p style="margin:0;color:#625d55;font-size:13px;line-height:1.6;">${escapeHtml(footerNote ?? "Este e-mail foi enviado automaticamente pelo Massoterapia Care.")}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeAttribute(value: string) {
  return escapeHtml(value).replace(/`/g, "&#096;");
}
