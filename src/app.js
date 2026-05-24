const steps = [
  "Intro",
  "Wake",
  "Commute",
  "Work",
  "Night",
  "Face",
  "Processing",
  "Receipt",
];

const formData = {
  shopping: "",
  lateNight: "",
  photoName: "",
};

let currentStep = 0;

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getFieldValue(id) {
  const el = document.getElementById(id);
  return el ? el.value : "";
}

function setChoice(key, value, buttonIds) {
  formData[key] = value;
  buttonIds.forEach((id) => {
    document.getElementById(id).classList.remove("active");
  });
  const activeId = `${key}-${value}`;
  const btn = document.getElementById(activeId);
  if (btn) btn.classList.add("active");
}

function handlePhoto(event) {
  const file = event.target.files[0];
  const photoName = document.getElementById("photoName");

  if (file) {
    formData.photoName = file.name;
    photoName.textContent = `Selected: ${file.name}`;
    photoName.classList.remove("hidden");
  } else {
    formData.photoName = "";
    photoName.classList.add("hidden");
  }
}

function updateProgress() {
  const percent = Math.round(((currentStep + 1) / steps.length) * 100);
  document.getElementById("progressStepLabel").textContent = steps[currentStep];
  document.getElementById("progressPercentLabel").textContent = percent + "%";
  document.getElementById("progressFill").style.width = percent + "%";
}

function goToStep(step) {
  for (let i = 0; i < steps.length; i++) {
    const section = document.getElementById(`step-${i}`);
    if (section) section.classList.add("hidden");
  }
  currentStep = step;
  document.getElementById(`step-${step}`).classList.remove("hidden");
  updateProgress();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function inferProfile() {
  const interests = getFieldValue("interests")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const dataPoints = [
    getFieldValue("name") && "Name",
    getFieldValue("email") && "Email",
    getFieldValue("city") && "Location",
    getFieldValue("morningApp") && "Morning app preference",
    getFieldValue("transport") && "Movement pattern",
    formData.shopping && "Shopping behavior",
    formData.lateNight && "Night-time attention window",
    formData.photoName && "Facial image",
    interests.length > 0 && "Interest graph",
  ].filter(Boolean);

  const adTags = [
    getFieldValue("city") && `${getFieldValue("city")} resident`,
    getFieldValue("email") && "reachable by direct marketing",
    getFieldValue("morningApp") && `${getFieldValue("morningApp")} morning user`,
    getFieldValue("transport") && `${getFieldValue("transport")} commuter`,
    formData.shopping === "yes" && "high-conversion online shopper",
    formData.lateNight === "yes" && "late-night attention segment",
    interests.length > 0 && `${interests[0]} enthusiast`,
  ].filter(Boolean);

  const possibleUses = [
    getFieldValue("email") ? "Match your identity across platforms and mailing lists" : null,
    getFieldValue("city")
      ? `Place you into a ${getFieldValue("city")}-based consumer and mobility cluster`
      : null,
    getFieldValue("transport")
      ? `Predict daily movement and time-based ad exposure from your ${getFieldValue("transport")} routine`
      : null,
    formData.shopping === "yes"
      ? "Estimate purchase intent, price sensitivity, and likelihood to click"
      : null,
    formData.lateNight === "yes"
      ? "Target you during lower-resistance browsing hours at night"
      : null,
    interests.length
      ? `Personalize content feeds and recommendations around ${interests.join(", ")}`
      : null,
    formData.photoName
      ? "Generate a face-linked profile that can outlive this interaction"
      : null,
  ].filter(Boolean);

  const dataValue =
    6 +
    (getFieldValue("name") ? 3 : 0) +
    (getFieldValue("email") ? 9 : 0) +
    (getFieldValue("city") ? 5 : 0) +
    (getFieldValue("morningApp") ? 3 : 0) +
    (getFieldValue("transport") ? 4 : 0) +
    (formData.shopping === "yes" ? 6 : 0) +
    (formData.lateNight === "yes" ? 4 : 0) +
    (formData.photoName ? 12 : 0) +
    interests.length * 2.5;

  return {
    interests,
    dataPoints,
    adTags,
    possibleUses,
    dataValue: dataValue.toFixed(1),
  };
}

function buildReceipt() {
  const profile = inferProfile();
  const receipt = document.getElementById("receiptCard");

  receipt.innerHTML = `
        <p>VISITOR: ${escapeHtml(getFieldValue("name") || "Anonymous")}</p>
        <p>EMAIL: ${escapeHtml(getFieldValue("email") || "Not provided")}</p>
        <p>LOCATION: ${escapeHtml(getFieldValue("city") || "Unknown")}</p>
        <p>PHOTO: ${formData.photoName ? "Uploaded" : "Not uploaded"}</p>
        <p>INTERESTS: ${profile.interests.length ? escapeHtml(profile.interests.join(", ")) : "None provided"}</p>
        <p>ESTIMATED DATA VALUE: $${escapeHtml(profile.dataValue)}</p>

        <div class="receipt-block">
          <p class="receipt-label">COLLECTED DATA POINTS</p>
          ${profile.dataPoints.map((item) => `<p>- ${escapeHtml(item)}</p>`).join("")}
        </div>

        <div class="receipt-block">
          <p class="receipt-label">ASSIGNED TAGS</p>
          ${profile.adTags.length ? profile.adTags.map((item) => `<p>- ${escapeHtml(item)}</p>`).join("") : "<p>- No tags created</p>"}
        </div>

        <div class="receipt-block">
          <p class="receipt-label">WHAT COULD HAPPEN NEXT</p>
          ${profile.possibleUses.length ? profile.possibleUses.map((item) => `<p>- ${escapeHtml(item)}</p>`).join("") : "<p>- No downstream uses generated</p>"}
        </div>
      `;
}

async function runProcessing() {
  goToStep(6);
  const processingFill = document.getElementById("processingFill");
  const values = [8, 18, 31, 47, 63, 78, 91, 100];

  for (const value of values) {
    await new Promise((resolve) => setTimeout(resolve, 320));
    processingFill.style.width = value + "%";
  }

  setTimeout(() => {
    buildReceipt();
    goToStep(7);
  }, 500);
}

function downloadReceipt() {
  const profile = inferProfile();

  const payload = {
    generated_at: new Date().toISOString(),
    project_title: "The Price of a Few Details",
    visitor_input: {
      name: getFieldValue("name"),
      email: getFieldValue("email"),
      city: getFieldValue("city"),
      interests: profile.interests,
      morningApp: getFieldValue("morningApp"),
      transport: getFieldValue("transport"),
      shopping: formData.shopping,
      lateNight: formData.lateNight,
      reflection: getFieldValue("reflection"),
      photo_uploaded: Boolean(formData.photoName),
      photo_name: formData.photoName || null,
    },
    inferred_profile: {
      collected_data_points: profile.dataPoints,
      assigned_tags: profile.adTags,
      possible_uses: profile.possibleUses,
      estimated_data_value: profile.dataValue,
    },
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "your-data-receipt.json";
  a.click();
  URL.revokeObjectURL(url);
}

function restartStory() {
  document.getElementById("name").value = "";
  document.getElementById("email").value = "";
  document.getElementById("city").value = "";
  document.getElementById("morningApp").value = "";
  document.getElementById("transport").value = "";
  document.getElementById("interests").value = "music, food, fashion";
  document.getElementById("reflection").value = "";
  document.getElementById("photo").value = "";
  document.getElementById("photoName").textContent = "";
  document.getElementById("photoName").classList.add("hidden");
  document.getElementById("processingFill").style.width = "0%";

  formData.shopping = "";
  formData.lateNight = "";
  formData.photoName = "";

  ["shopping-yes", "shopping-no", "lateNight-yes", "lateNight-no"].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.classList.remove("active");
  });

  goToStep(0);
}

if (typeof document !== "undefined" && document.getElementById("progressStepLabel")) {
  updateProgress();
}

if (typeof module !== "undefined") {
  module.exports = {
    formData,
    steps,
    escapeHtml,
    getFieldValue,
    setChoice,
    handlePhoto,
    updateProgress,
    goToStep,
    inferProfile,
    buildReceipt,
    downloadReceipt,
    restartStory,
  };
}
