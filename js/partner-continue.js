/* ============================= */
/* 🔐 JWT PROTECTION */
/* ============================= */

const TOKEN_KEY = "token";
const token = localStorage.getItem(TOKEN_KEY);

// If no token → redirect to login
if (!token) {
  window.location.href = "partner-login.html";
}

/* ============================= */
/* MESSAGE SYSTEM */
/* ============================= */

const msgBox = document.getElementById("msgBox");

function showMessage(text, type) {
  msgBox.textContent = text;
  msgBox.className = "msg " + type;
  msgBox.classList.add("show");
}

/* ============================= */
/* IMAGE PREVIEW */
/* ============================= */

function setupPreview(inputId, previewId) {
  document.getElementById(inputId).addEventListener("change", function () {

    const img = document.getElementById(previewId);

    if (this.files[0] && this.files[0].type.startsWith("image/")) {
      img.src = URL.createObjectURL(this.files[0]);
      img.classList.add("show");
    } else {
      img.removeAttribute("src");
      img.classList.remove("show");
    }

  });
}

setupPreview("car_image", "car_preview");
setupPreview("logbook", "logbook_preview");
setupPreview("inspection_report", "inspection_preview");
setupPreview("uber_report", "uber_preview");

/* ============================= */
/* SUBMIT CONTINUE REGISTRATION */
/* ============================= */

async function submitPartnerDetails() {

  const number_plate = document.getElementById("number_plate").value.trim();
  const car_make = document.getElementById("car_make").value.trim();
  const car_model = document.getElementById("car_model").value.trim();

  const car_image = document.getElementById("car_image").files[0];
  const logbook = document.getElementById("logbook").files[0];
  const inspection = document.getElementById("inspection_report").files[0];
  const uber = document.getElementById("uber_report").files[0];

  if (!number_plate || !car_make || !car_model || !car_image || !logbook || !inspection) {
    showMessage("Please complete all required fields.", "error");
    return;
  }

  const formData = new FormData();

  formData.append("number_plate", number_plate);
  formData.append("car_make", car_make);
  formData.append("car_model", car_model);
  formData.append("car_image", car_image);
  formData.append("logbook", logbook);
  formData.append("inspection_report", inspection);

  if (uber) {
    formData.append("uber_report", uber);
  }

  try {

    showMessage("Submitting details...", "success");

    const res = await fetch(
      "https://drivers-backend-4spp.onrender.com/continue-partner-reg",
      {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + token
        },
        body: formData
      }
    );

    // If token expired or invalid
    if (res.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      window.location.href = "partner-login.html";
      return;
    }

    const data = await res.json();

    if (!res.ok) {
      showMessage(data.error || "Submission failed.", "error");
      return;
    }

    showMessage("Partner registration completed successfully.", "success");

    // Redirect to dashboard after success
    setTimeout(() => {
      window.location.href = "owner-dashboard.html";
    }, 1500);

  } catch (err) {

    showMessage("Network error. Please try again.", "error");

  }
}

/* ============================= */
/* SUBMIT BUTTON EVENT LISTENER */
/* ============================= */

document.getElementById("submitPartnerBtn")
  .addEventListener("click", submitPartnerDetails);

const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

menuToggle.addEventListener("click", () => {
  navMenu.classList.toggle("show");

  const icon = menuToggle.querySelector("i");

  if (navMenu.classList.contains("show")) {
    icon.classList.replace("fa-bars", "fa-times");
  } else {
    icon.classList.replace("fa-times", "fa-bars");
  }
});
