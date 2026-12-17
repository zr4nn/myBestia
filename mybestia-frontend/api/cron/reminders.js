import { createClient } from "@supabase/supabase-js";

const TASK_META = {
  feeding: { label: "Pakan", color: "#047857", bg: "#d1fae5" },
  substrate: { label: "Substrate", color: "#0369a1", bg: "#e0f2fe" },
  molt_check: { label: "Cek Molting", color: "#b45309", bg: "#fef3c7" },
};

// APP_URL opsional; fallback ke domain produksi.
const APP_URL = (
  process.env.APP_URL || "https://mybestia-frontend.vercel.app"
).replace(/\/$/, "");

const esc = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const formatDate = (value) =>
  new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));

const taskMeta = (code) =>
  TASK_META[code] || { label: code, color: "#475569", bg: "#f1f5f9" };

const overdueLabel = (item) => {
  const days =
    Math.floor((Date.now() - new Date(item.last_done).getTime()) / 86_400_000) -
    item.interval_days;
  return days > 0 ? `Telat ${days} hari` : "Jatuh tempo";
};

const groupByAnimal = (items) => {
  const groups = new Map();
  for (const item of items) {
    if (!groups.has(item.animal_id)) {
      groups.set(item.animal_id, { name: item.animal_name, items: [] });
    }
    groups.get(item.animal_id).items.push(item);
  }
  return [...groups.values()];
};

const renderDigest = (items) => {
  const groups = groupByAnimal(items);
  const preheader = `${items.length} tugas perawatan menunggu: ${groups
    .map((group) => group.name)
    .join(", ")}.`;

  const animalCards = groups
    .map(
      (group) => `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:14px;border:1px solid #e2e8f0;border-radius:12px;">
        <tr>
          <td width="5" bgcolor="#10b981" style="background:#10b981;border-radius:12px 0 0 12px;">&nbsp;</td>
          <td style="padding:16px 18px;">
            <div style="font-size:16px;font-weight:700;color:#0f172a;">${esc(group.name)}</div>
            ${group.items
              .map((item) => {
                const meta = taskMeta(item.task_type_code);
                return `
              <div style="margin-top:12px;padding-top:12px;border-top:1px solid #f1f5f9;">
                <span style="display:inline-block;padding:3px 9px;border-radius:999px;background:${meta.bg};color:${meta.color};font-size:12px;font-weight:700;">${esc(meta.label)}</span>
                <span style="display:inline-block;margin-left:6px;padding:3px 9px;border-radius:999px;background:#fee2e2;color:#b91c1c;font-size:12px;font-weight:700;">${esc(overdueLabel(item))}</span>
                <div style="font-size:13px;color:#64748b;margin-top:6px;">
                  Terakhir: ${formatDate(item.last_done)} · setiap ${item.interval_days} hari
                </div>
              </div>`;
              })
              .join("")}
          </td>
        </tr>
      </table>`,
    )
    .join("");

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="color-scheme" content="light only" />
  <title>Pengingat MyBestia</title>
</head>
<body style="margin:0;padding:0;background:#f1f5f9;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all;">${esc(preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f1f5f9">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
          <tr>
            <td bgcolor="#064e3b" style="background:#064e3b;border-radius:16px 16px 0 0;padding:28px 28px 24px;">
              <div style="font-size:12px;letter-spacing:2px;color:#a7f3d0;font-weight:700;">🐾 MYBESTIA</div>
              <div style="font-size:24px;line-height:1.25;color:#ffffff;font-weight:700;margin-top:8px;">Pengingat perawatan</div>
              <div style="font-size:13px;color:#d1fae5;margin-top:6px;">${formatDate(new Date())}</div>
            </td>
          </tr>
          <tr>
            <td style="background:#ffffff;padding:24px 28px 10px;border-left:1px solid #e2e8f0;border-right:1px solid #e2e8f0;">
              <div style="font-size:15px;color:#334155;">
                <strong style="font-size:20px;color:#0f172a;">${items.length} tugas</strong> menunggu di ${groups.length} hewan.
              </div>
            </td>
          </tr>
          <tr>
            <td style="background:#ffffff;padding:6px 28px 0;border-left:1px solid #e2e8f0;border-right:1px solid #e2e8f0;">
              ${animalCards}
            </td>
          </tr>
          <tr>
            <td style="background:#ffffff;padding:8px 28px 28px;border-left:1px solid #e2e8f0;border-right:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;border-radius:0 0 16px 16px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td bgcolor="#059669" style="background:#059669;border-radius:10px;">
                    <a href="${APP_URL}" style="display:inline-block;padding:13px 24px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;">Buka MyBestia →</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:18px 12px 6px;font-size:12px;line-height:1.6;color:#94a3b8;">
              Email otomatis karena pengingat email aktif.<br />
              <a href="${APP_URL}/pengaturan" style="color:#64748b;text-decoration:underline;">Ubah pengaturan</a>
              ·
              <a href="${APP_URL}/pengingat" style="color:#64748b;text-decoration:underline;">Lihat pengingat</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

const renderText = (items) => {
  const groups = groupByAnimal(items);
  const lines = [
    "MYBESTIA — Pengingat perawatan",
    `${items.length} tugas menunggu · ${formatDate(new Date())}`,
    "",
  ];

  for (const group of groups) {
    lines.push(group.name);
    for (const item of group.items) {
      lines.push(
        `- ${taskMeta(item.task_type_code).label} — ${overdueLabel(item)}`,
      );
      lines.push(
        `  Terakhir: ${formatDate(item.last_done)} · setiap ${item.interval_days} hari`,
      );
    }
    lines.push("");
  }

  lines.push(`Buka MyBestia: ${APP_URL}`);
  lines.push(`Ubah pengaturan: ${APP_URL}/pengaturan`);
  return lines.join("\n");
};

export { renderDigest, renderText };

export default async function handler(req, res) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret || req.headers.authorization !== `Bearer ${cronSecret}`) {
    if (!cronSecret) console.error("Cron: CRON_SECRET tidak diset.");
    return res.status(401).json({ error: "Unauthorized" });
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  const from = process.env.REMINDER_FROM || "MyBestia <onboarding@resend.dev>";

  const missing = Object.entries({
    VITE_SUPABASE_URL: supabaseUrl,
    SUPABASE_SERVICE_ROLE_KEY: serviceKey,
    RESEND_API_KEY: resendKey,
  })
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length) {
    console.error("Cron: environment belum lengkap:", missing.join(", "));
    return res
      .status(500)
      .json({ error: `Environment cron belum lengkap: ${missing.join(", ")}` });
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: due, error } = await supabase.rpc("due_reminders");
  if (error) return res.status(500).json({ error: error.message });
  if (!due?.length) return res.status(200).json({ sent: 0, tasks: 0 });

  const byUser = new Map();
  for (const item of due) {
    const list = byUser.get(item.user_id) || [];
    list.push(item);
    byUser.set(item.user_id, list);
  }

  let sent = 0;
  const errors = [];
  for (const items of byUser.values()) {
    const email = items[0].email;
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: email,
          subject: `${items.length} tugas perawatan menunggu · MyBestia`,
          html: renderDigest(items),
          text: renderText(items),
        }),
      });

      if (!response.ok) {
        const detail = `Resend ${response.status}: ${(await response.text()).slice(0, 500)}`;
        console.error("Cron: email gagal", email, detail);
        errors.push({ email, error: detail });
        continue;
      }
    } catch (err) {
      const detail = err?.message || String(err);
      console.error("Cron: request email gagal", email, detail);
      errors.push({ email, error: detail });
      continue;
    }

    const { error: stateError } = await supabase.from("reminder_states").upsert(
      items.map((item) => ({
        user_id: item.user_id,
        animal_id: item.animal_id,
        task_type_code: item.task_type_code,
        last_notified_at: new Date().toISOString(),
      })),
      { onConflict: "animal_id,task_type_code" },
    );
    if (stateError) {
      console.error("Cron: gagal simpan reminder_states", email, stateError.message);
      errors.push({ email, error: `state: ${stateError.message}` });
    }
    sent += 1;
  }

  const payload = { sent, tasks: due.length };
  if (errors.length) payload.errors = errors;
  return res.status(200).json(payload);
}
