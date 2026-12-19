const cfg = window.APP_CONFIG || {};
const form = document.getElementById("registrationForm");
const message = document.getElementById("formMessage");
const submitButton = document.getElementById("submitButton");

document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("mainNav").classList.toggle("open");
});
document.querySelectorAll("#mainNav a").forEach(link => link.addEventListener("click", () => {
  document.getElementById("mainNav").classList.remove("open");
}));

// Workshop deadline: 20 December 2026, 11:59 PM (Nepal time)
const WORKSHOP_DEADLINE = new Date("2026-12-21T23:59:00+05:45");
// Project & Robo Race deadline: 29 December 2026, 8:00 PM (Nepal time)
const EXPO_DEADLINE = new Date("2026-12-29T20:00:00+05:45");

function closedBanner(msg) {
  const div = document.createElement("div");
  div.style.cssText = "background:#fff2f2;border:1px solid #f5c6c6;border-radius:8px;padding:18px 22px;text-align:center;margin-top:10px";
  div.innerHTML = `<p style="margin:0;font-size:14px;font-weight:700;color:#b33c30">🔒 Registration Closed</p><p style="margin:6px 0 0;font-size:12px;color:#7a3030">${msg}</p>`;
  return div;
}

function disableForm(formEl, submitBtn, msgEl, bannerMsg) {
  formEl.querySelectorAll("input, textarea, button, select").forEach(el => {
    el.disabled = true;
    el.style.opacity = "0.5";
    el.style.cursor = "not-allowed";
  });
  submitBtn.style.display = "none";
  msgEl.parentNode.insertBefore(closedBanner(bannerMsg), msgEl);
}

// Check and close workshop form if past deadline
if (new Date() > WORKSHOP_DEADLINE) {
  disableForm(form, submitButton, message,
    "Workshop registration closed on 20 December 2024 at 11:59 PM. Thank you for your interest!");
}

// Check and close project & robo race forms if past deadline
const projectForm = document.getElementById("projectForm");
const projectMessage = document.getElementById("projectFormMessage");
const projectSubmitButton = document.getElementById("projectSubmitButton");
const roboraceForm = document.getElementById("roboraceForm");
const raceMessage = document.getElementById("raceFormMessage");
const raceSubmitButton = document.getElementById("raceSubmitButton");

if (new Date() > EXPO_DEADLINE) {
  disableForm(projectForm, projectSubmitButton, projectMessage,
    "Project Exhibition registration closed on 29 December 2024 at 8:00 PM. Thank you for your interest!");
  disableForm(roboraceForm, raceSubmitButton, raceMessage,
    "Robo Race registration closed on 29 December 2024 at 8:00 PM. Thank you for your interest!");
}

// Workshop form submit
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (new Date() > WORKSHOP_DEADLINE) return;

  message.className = "form-message";
  message.textContent = "";

  const data = new FormData(form);
  const payload = {
    school_name: data.get("school_name").trim(),
    school_address: data.get("school_address").trim(),
    contact_person: data.get("contact_person").trim(),
    contact_phone: data.get("contact_phone").trim(),
    contact_email: data.get("contact_email").trim().toLowerCase(),
    male_student_name: data.get("male_name").trim(),
    male_student_class: data.get("male_class").trim(),
    male_student_address: data.get("male_address").trim(),
    female_student_name: data.get("female_name").trim(),
    female_student_class: data.get("female_class").trim(),
    female_student_address: data.get("female_address").trim()
  };

  if (Object.values(payload).some(v => !v)) {
    message.classList.add("error");
    message.textContent = "Please complete all required fields.";
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "Submitting registration…";

  try {
    const response = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    let result = {};
    try { result = await response.json(); } catch (_) {}
    if (!response.ok) throw new Error(result.error || "Registration could not be completed.");
    form.reset();
    message.classList.add("success");
    message.textContent = "Registration successful! We look forward to seeing you at MPI Expo 2026.";
  } catch (error) {
    message.classList.add("error");
    message.textContent = error.message || "We could not submit your registration. Please try again.";
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Submit registration <span>↗</span>';
  }
});

// Project Exhibition form submit
projectForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (new Date() > EXPO_DEADLINE) return;

  projectMessage.className = "form-message";
  projectMessage.textContent = "";

  const data = new FormData(projectForm);
  const payload = {
    contact_person: data.get("proj_contact_person").trim(),
    contact_phone: data.get("proj_contact_phone").trim(),
    contact_email: data.get("proj_contact_email").trim().toLowerCase(),
    institution: data.get("proj_institution").trim(),
    project_title: data.get("proj_title").trim(),
    project_description: data.get("proj_description").trim(),
    member1_name: data.get("member1_name").trim(),
    member1_class: data.get("member1_class").trim(),
    member2_name: data.get("member2_name").trim(),
    member2_class: data.get("member2_class").trim(),
    member3_name: data.get("member3_name").trim(),
    member3_class: data.get("member3_class").trim(),
    member4_name: data.get("member4_name").trim(),
    member4_class: data.get("member4_class").trim(),
  };

  const required = ["contact_person","contact_phone","contact_email","institution","project_title","project_description","member1_name","member1_class","member2_name","member2_class","member3_name","member3_class"];
  if (required.some(k => !payload[k])) {
    projectMessage.classList.add("error");
    projectMessage.textContent = "Please complete all required fields.";
    return;
  }

  projectSubmitButton.disabled = true;
  projectSubmitButton.textContent = "Submitting registration…";

  try {
    const response = await fetch("/api/project-register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    let result = {};
    try { result = await response.json(); } catch (_) {}
    if (!response.ok) throw new Error(result.error || "Registration could not be completed.");
    projectForm.reset();
    projectMessage.classList.add("success");
    projectMessage.textContent = "Registration successful! We look forward to seeing your project at MPI Expo 2026.";
  } catch (error) {
    projectMessage.classList.add("error");
    projectMessage.textContent = error.message || "We could not submit your registration. Please try again.";
  } finally {
    projectSubmitButton.disabled = false;
    projectSubmitButton.innerHTML = 'Submit project registration <span>↗</span>';
  }
});

// Robo Race form submit
roboraceForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (new Date() > EXPO_DEADLINE) return;

  raceMessage.className = "form-message";
  raceMessage.textContent = "";

  const data = new FormData(roboraceForm);
  const payload = {
    race_team_name: data.get("race_team_name").trim(),
    race_robot_name: data.get("race_robot_name").trim(),
    race_contact_phone: data.get("race_contact_phone").trim(),
    race_contact_email: data.get("race_contact_email").trim().toLowerCase(),
    race_institution: data.get("race_institution").trim(),
    race_member1_name: data.get("race_member1_name").trim(),
    race_member1_class: data.get("race_member1_class").trim(),
    race_member2_name: data.get("race_member2_name").trim(),
    race_member2_class: data.get("race_member2_class").trim(),
    race_member3_name: data.get("race_member3_name").trim(),
    race_member3_class: data.get("race_member3_class").trim(),
  };

  const required = ["race_team_name","race_robot_name","race_contact_phone","race_contact_email","race_institution","race_member1_name","race_member1_class"];
  if (required.some(k => !payload[k])) {
    raceMessage.classList.add("error");
    raceMessage.textContent = "Please complete all required fields.";
    return;
  }

  raceSubmitButton.disabled = true;
  raceSubmitButton.textContent = "Submitting registration…";

  try {
    const response = await fetch("/api/roborace_register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    let result = {};
    try { result = await response.json(); } catch (_) {}
    if (!response.ok) throw new Error(result.error || "Registration could not be completed.");
    roboraceForm.reset();
    raceMessage.classList.add("success");
    raceMessage.textContent = "Registration successful! Get your robot ready for MPI Expo 2026.";
  } catch (error) {
    raceMessage.classList.add("error");
    raceMessage.textContent = error.message || "We could not submit your registration. Please try again.";
  } finally {
    raceSubmitButton.disabled = false;
    raceSubmitButton.innerHTML = 'Submit race registration <span>↗</span>';
  }
});
