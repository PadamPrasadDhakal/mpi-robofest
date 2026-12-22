const { createClient } = require("@supabase/supabase-js");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { school_name, feedback } = req.body || {};
  if (!school_name || !school_name.trim()) {
    return res.status(400).json({ error: "School name is required." });
  }

  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  const { error } = await supabase.from("feedbacks").insert({
    school_name: school_name.trim(),
    feedback: feedback ? feedback.trim() : null
  });

  if (error) return res.status(500).json({ error: "Could not save feedback." });
  return res.status(200).json({ ok: true });
};
