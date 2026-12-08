/* =============================================================
   1. VARIABLES
   var   -> function-scoped (one example for the course requirement)
   let   -> block-scoped, a value that can change
   const -> block-scoped, a binding that is not reassigned
   ============================================================= */
var facilityName = "Sunridge Medical Center";

const OPENS_AT = 8;       // 8 AM
const CLOSES_AT = 18;     // 6 PM
const FALLBACK_FEE = 300; // ₱300 when no department matches

let patientTally = 96;
let staffOnDuty = 7;
let bedsFree = 22;
let activeSpecialty = "All";

/* =============================================================
   2 & 3. OBJECTS + ARRAYS
   Each department and doctor is an object inside an array.
   The page loops through these arrays to print its cards.
   ============================================================= */
const departmentList = [
  {
    id: "family",
    name: "Family Medicine",
    blurb: "Everyday checkups, sick visits, and referrals for all ages.",
    fee: 300,
    icon: "home"
  },
  {
    id: "pediatrics",
    name: "Pediatrics",
    blurb: "Vaccines, growth tracking, and care from newborn to teen.",
    fee: 350,
    icon: "baby"
  },
  {
    id: "cardiology",
    name: "Cardiology",
    blurb: "Heart screenings, ECGs, and long-term cardiac follow-up.",
    fee: 500,
    icon: "pulse"
  },
  {
    id: "neurology",
    name: "Neurology",
    blurb: "Headache, memory, and nervous-system assessments.",
    fee: 550,
    icon: "spiral"
  },
  {
    id: "dermatology",
    name: "Dermatology",
    blurb: "Treatment for rashes, acne, and chronic skin conditions.",
    fee: 400,
    icon: "drop"
  },
  {
    id: "orthopedics",
    name: "Orthopedics",
    blurb: "Joint pain, sports injuries, and rehabilitation plans.",
    fee: 450,
    icon: "joint"
  }
];

const doctorList = [
  { fullName: "Dr. Marco Lim", specialty: "Family Medicine", tag: "ML", onLeave: false, about: "Ten years in general practice with a focus on preventive care." },
  { fullName: "Dr. Sofia Reyes", specialty: "Pediatrics", tag: "SR", onLeave: false, about: "Cares for newborns through teens; keen on wellness visits." },
  { fullName: "Dr. Daniel Ocampo", specialty: "Cardiology", tag: "DO", onLeave: false, about: "Interventional cardiologist experienced in complex cardiac cases." },
  { fullName: "Dr. Nina Villareal", specialty: "Neurology", tag: "NV", onLeave: true, about: "Migraine management and memory-disorder assessments." },
  { fullName: "Dr. Paolo Garcia", specialty: "Dermatology", tag: "PG", onLeave: false, about: "Treats acne, eczema, and other long-term skin concerns." },
  { fullName: "Dr. Kaye Fernandez", specialty: "Orthopedics", tag: "KF", onLeave: false, about: "Sports-medicine surgeon focused on knees and shoulders." },
  { fullName: "Dr. Ivan Cortez", specialty: "Family Medicine", tag: "IC", onLeave: true, about: "Chronic-disease management and adult wellness checks." },
  { fullName: "Dr. Leah Torres", specialty: "Pediatrics", tag: "LT", onLeave: false, about: "Developmental pediatrics and childhood allergy care." }
];

// SINGLETON: one shared booking store for this page session.
// The private array cannot be replaced or accessed directly from outside.
const bookingStore = (function createBookingStore() {
  const bookings = [];

  return {
    add(booking) {
      bookings.push(booking);
    },
    getAll() {
      return [...bookings];
    }
  };
})();

/* =============================================================
   4. FUNCTIONS — print the interface from the data above
   Each name says exactly what it does.
   ============================================================= */

/* --- Page setup --- */
// Gets the SVG picture for a department (falls back to the pulse icon).
function getDepartmentIcon(iconName) {
  const shapes = {
    home: '<path d="M4 11 12 4l8 7"/><path d="M6.5 10v10h11V10"/><path d="M10 20v-5h4v5"/>',
    baby: '<circle cx="12" cy="12" r="8"/><path d="M9 10.5h.01M15 10.5h.01"/><path d="M9.5 14.5c1.5 1.4 3.5 1.4 5 0"/>',
    pulse: '<path d="M3 12h4l2-5 3.5 11L15 12h6"/>',
    spiral: '<path d="M12 4a8 8 0 1 0 8 8"/><path d="M12 8.5a3.5 3.5 0 1 1 3.5 3.5"/><path d="M12 12h3.5"/>',
    drop: '<path d="M12 3.5s6 6.3 6 10.2A6 6 0 0 1 6 13.7C6 9.8 12 3.5 12 3.5Z"/>',
    joint: '<circle cx="7.5" cy="7.5" r="2.6"/><circle cx="16.5" cy="16.5" r="2.6"/><path d="M9.4 9.4 14.6 14.6"/>'
  };
  return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[iconName] || shapes.pulse}</svg>`;
}

// Shows all 6 department cards by looping over departmentList.
function showDepartments() {
  const grid = document.getElementById("dept-grid");
  grid.innerHTML = departmentList.map((dept) => `
      <article class="dept">
        <span class="dept__icon">${getDepartmentIcon(dept.icon)}</span>
        <h3>${dept.name}</h3>
        <p>${dept.blurb}</p>
        <span class="dept__fee">Consults from ₱${dept.fee}</span>
      </article>`).join("");
}

// Puts the departments into the dropdown menu.
function fillDepartmentDropdown() {
  const select = document.getElementById("patient-dept");
  for (const dept of departmentList) {
    const option = document.createElement("option");
    option.value = dept.id;
    option.textContent = dept.name;
    select.appendChild(option);
  }
}

// Shows the specialty filter buttons (All + every specialty found).
function showFilterButtons() {
  const row = document.getElementById("filter-row");
  const specialties = ["All", ...new Set(doctorList.map((doc) => doc.specialty))];
  row.innerHTML = "";
  for (const specialty of specialties) {
    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = "chip" + (specialty === activeSpecialty ? " chip--active" : "");
    pill.textContent = specialty;
    pill.setAttribute("aria-pressed", String(specialty === activeSpecialty));
    pill.addEventListener("click", () => {
      activeSpecialty = specialty;
      showFilterButtons();
      showDoctors();
      // Keep keyboard focus on the chosen pill after the list rebuilds.
      const focused = Array.from(row.children).find((btn) => btn.textContent === specialty);
      if (focused) focused.focus({ preventScroll: true });
    });
    row.appendChild(pill);
  }
}

// Shows the doctor cards, filtered by the chosen specialty.
function showDoctors() {
  const grid = document.getElementById("doctor-grid");
  const shown = activeSpecialty === "All"
    ? doctorList
    : doctorList.filter((doc) => doc.specialty === activeSpecialty);
  grid.innerHTML = "";
  if (shown.length === 0) {
    grid.innerHTML = '<p class="note">No doctors listed under this specialty right now.</p>';
    return;
  }
  for (const doc of shown) {
    const card = document.createElement("article");
    card.className = "doc";
    card.innerHTML = `
      <span class="doc__avatar">${doc.tag}</span>
      <h3>${doc.fullName}</h3>
      <p class="doc__spec">${doc.specialty}</p>
      <p class="doc__bio">${doc.about}</p>
      <p class="doc__status"><span class="dot${doc.onLeave ? " dot--busy" : ""}"></span>${doc.onLeave ? "Fully booked today" : "Available today"}</p>`;
    grid.appendChild(card);
  }
}

/* --- Fees & booking --- */
// Gets the fee for a chosen department (₱300 fallback if not found).
function getDepartmentFee(deptId) {
  const match = departmentList.find((dept) => dept.id === deptId);
  return match ? match.fee : FALLBACK_FEE;
}

// Turns a number into ₱1,000 format.
function formatFee(amount) {
  return "₱" + amount.toLocaleString("en-PH");
}

// Makes a booking reference like SMC-261031-42.
function generateBookingID() {
  const now = new Date();
  const ymd = String(now.getFullYear()).slice(-2)
    + String(now.getMonth() + 1).padStart(2, "0")
    + String(now.getDate()).padStart(2, "0");
  const tail = String(Math.floor(Math.random() * 90) + 10);
  return `SMC-${ymd}-${tail}`;
}

// FACTORY: creates a consistently shaped booking object from form values.
function createBooking(values, department) {
  return {
    id: generateBookingID(),
    patient: values.name.trim(),
    department: department ? department.name : "Family Medicine",
    date: values.date,
    fee: department ? department.fee : FALLBACK_FEE,
    placedAt: new Date().toISOString()
  };
}

// Updates the fee shown on the page when the department changes.
function updateFeeDisplay() {
  const deptId = document.getElementById("patient-dept").value;
  const fee = deptId ? getDepartmentFee(deptId) : 0;
  document.getElementById("fee-display").textContent = formatFee(fee);
}

// Runs when the form is submitted — validates, then saves the booking.
function handleFormSubmit(event) {
  event.preventDefault();
  const values = {
    name: document.getElementById("patient-name").value,
    dept: document.getElementById("patient-dept").value,
    date: document.getElementById("patient-date").value
  };
  if (!validateForm(values)) return;
  const dept = departmentList.find((d) => d.id === values.dept);
  const booking = createBooking(values, dept);
  bookingStore.add(booking);
  showBookingSummary(booking);
  addOnePatient();
}

// Prints the booking details on the receipt.
function showBookingSummary(booking) {
  document.getElementById("confirm-empty").style.display = "none";
  const body = document.getElementById("confirm-body");
  body.classList.add("show");
  document.getElementById("c-name").textContent = booking.patient;
  document.getElementById("c-dept").textContent = booking.department;
  document.getElementById("c-date").textContent = formatDate(booking.date);
  document.getElementById("c-fee").textContent = formatFee(booking.fee);
  document.getElementById("c-id").textContent = "Reference no. " + booking.id;
}

/* --- Validation & formatting --- */
// Shows or hides the red error message on a field.
function markFieldError(fieldId, hasError) {
  const field = document.getElementById(fieldId);
  field.classList.toggle("invalid", hasError);
  field.querySelector("input, select").setAttribute("aria-invalid", String(hasError));
}

// Checks the form — returns true only if every field is filled.
function validateForm(values) {
  const problems = [];
  const nameMissing = values.name.trim() === "";
  const deptMissing = values.dept === "";
  const dateMissing = values.date === "";
  markFieldError("field-name", nameMissing);
  markFieldError("field-dept", deptMissing);
  markFieldError("field-date", dateMissing);
  if (nameMissing) problems.push("name");
  if (deptMissing) problems.push("department");
  if (dateMissing) problems.push("date");
  return problems.length === 0;
}

// Turns 2026-10-31 into October 31, 2026.
function formatDate(isoDate) {
  const date = new Date(isoDate + "T00:00:00");
  return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

/* --- Stats & status --- */
// Adds 1 to the patients-seen counter and refreshes the strip.
function addOnePatient() {
  patientTally += 1;
  showStats();
}

// Shows the 4 numbers in the stats strip (including today's date).
function showStats() {
  document.getElementById("stat-patients").textContent = patientTally;
  document.getElementById("stat-doctors").textContent = staffOnDuty;
  document.getElementById("stat-beds").textContent = bedsFree;
  const today = new Date();
  document.getElementById("stat-date").textContent = today.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

// Returns true if the time is between 8 AM and 6 PM.
function isHospitalOpen() {
  const hour = new Date().getHours();
  return hour >= OPENS_AT && hour < CLOSES_AT;
}

// Shows "open" or "closed" under the clinic status.
function showStatus() {
  document.getElementById("status-text").textContent = isHospitalOpen()
    ? "Front desk open — walk-ins welcome"
    : "Clinic closed — emergency care only";
}

// Puts the current year in the footer.
function showCurrentYear() {
  document.getElementById("year").textContent = new Date().getFullYear();
}

// Starts the whole page — runs all the other functions once.
function startPage() {
  document.title = facilityName + " — Book a Visit";
  showStats();
  showStatus();
  showDepartments();
  fillDepartmentDropdown();
  showFilterButtons();
  showDoctors();
  showCurrentYear();
  document.getElementById("patient-dept").addEventListener("change", updateFeeDisplay);
  document.getElementById("appointment-form").addEventListener("submit", handleFormSubmit);
}

document.addEventListener("DOMContentLoaded", startPage);
