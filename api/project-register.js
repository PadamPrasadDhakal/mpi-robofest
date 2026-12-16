const { createClient } = require("@supabase/supabase-js");

const required = [
  "contact_person", "contact_phone", "contact_email", "institution",
  "project_title", "project_description",
  "member1_name", "member1_class",
  "member2_name", "member2_class",
  "member3_name", "member3_class"
];

const limits = {
  contact_person: 120, contact_phone: 25, contact_email: 180, institution: 200,
  project_title: 200, project_description: 600,
  member1_name: 120, member1_class: 50,
  member2_name: 120, member2_class: 50,
  member3_name: 120, member3_class: 50,
  member4_name: 120, member4_class: 50
};

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const body = req.body || {};
  for (const field of required) {
    if (typeof body[field] !== "string" || !body[field].trim())
      return res.status(400).json({ error: "Please complete all required fields." });
  }

  const values = {};
  for (const [field, max] of Object.entries(limits)) {
    const val = typeof body[field] === "string" ? body[field].trim() : "";
    if (val.length > max) return res.status(400).json({ error: "One or more fields are too long." });
    values[field] = val;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.contact_email))
    return res.status(400).json({ error: "Please enter a valid contact email." });

  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY)
    return res.status(500).json({ error: "Registration database is not configured." });

  try {
    const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { error } = await db.from("project_registrations").insert(values);
    if (error) return res.status(500).json({ error: "Could not save registration. Please try again." });
    return res.status(200).json({ success: true });
  } catch {
    return res.status(500).json({ error: "An unexpected error occurred." });
  }
};
