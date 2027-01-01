const { createClient } = require("@supabase/supabase-js");

const required = [
  "race_team_name", "race_robot_name", "race_contact_phone", "race_contact_email", "race_institution",
  "race_member1_name", "race_member1_class",
  "race_member2_name", "race_member2_class"
];

const limits = {
  race_team_name: 120, race_robot_name: 120, race_contact_phone: 25,
  race_contact_email: 180, race_institution: 200,
  race_member1_name: 120, race_member1_class: 50,
  race_member2_name: 120, race_member2_class: 50,
  race_member3_name: 120, race_member3_class: 50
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

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.race_contact_email))
    return res.status(400).json({ error: "Please enter a valid contact email." });

  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY)
    return res.status(500).json({ error: "Registration database is not configured." });

  try {
    const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { error } = await db.from("roborace_registrations").insert(values);
    if (error) return res.status(500).json({ error: "Could not save registration. Please try again." });
    return res.status(200).json({ success: true });
  } catch {
    return res.status(500).json({ error: "An unexpected error occurred." });
  }
};
