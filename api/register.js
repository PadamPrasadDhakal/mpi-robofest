const { createClient } = require("@supabase/supabase-js");

const fields = [
  "school_name", "school_address", "contact_person", "contact_phone", "contact_email",
  "male_student_name", "male_student_class", "male_student_address",
  "female_student_name", "female_student_class", "female_student_address"
];

const limits = {
  school_name: 180, school_address: 240, contact_person: 120, contact_phone: 25,
  contact_email: 180, male_student_name: 120, male_student_class: 30,
  male_student_address: 240, female_student_name: 120, female_student_class: 30,
  female_student_address: 240
};

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const body = req.body || {};
  for (const field of fields) {
    if (typeof body[field] !== "string" || !body[field].trim())
      return res.status(400).json({ error: "Please complete all required fields." });
  }

  const values = Object.fromEntries(fields.map(f => [f, body[f].trim()]));
  for (const [field, max] of Object.entries(limits)) {
    if (values[field].length > max) return res.status(400).json({ error: "One or more fields are too long." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.contact_email))
    return res.status(400).json({ error: "Please enter a valid school contact email." });

  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY)
    return res.status(500).json({ error: "Registration database is not configured." });

  try {
    const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { error } = await db.from("registrations").insert(values);
    if (error) return res.status(500).json({ error: "Could not save registration. Please try again." });
    return res.status(200).json({ success: true });
  } catch {
    return res.status(500).json({ error: "An unexpected error occurred." });
  }
};
