// Lumen Dental Studio - dependency-free interactions.

(() => {
  // ---- Mobile navigation ---------------------------------------------------
  const toggle = document.querySelector(".nav-toggle");
  const links = document.getElementById("nav-links");
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    links.classList.toggle("open", open);
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  // ---- Reveal on scroll ----------------------------------------------------
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // ---- Schedule ------------------------------------------------------------
  // Opening hours per weekday (0 = Sunday). Missing means closed.
  const HOURS = { 1: [8, 19], 2: [8, 19], 3: [8, 19], 4: [8, 19], 5: [8, 15] };
  const LUNCH_HOUR = 12;
  const DAYS_SHOWN = 10;

  const pad = (n) => String(n).padStart(2, "0");
  const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fromISO = (iso) => new Date(`${iso}T00:00`);
  const formatTime = (h) => `${h % 12 || 12}:00 ${h < 12 ? "AM" : "PM"}`;
  const weekday = (d) => d.toLocaleDateString("en-US", { weekday: "short" });

  // Pseudo-random but stable "booked" slots, so the demo looks realistic.
  const isBooked = (iso, hour) => {
    const seed = [...iso].reduce((a, c) => a + c.charCodeAt(0), 0) + hour * 7;
    return seed % 4 === 0;
  };

  const slotsFor = (iso) => {
    const hours = HOURS[fromISO(iso).getDay()];
    if (!hours) return [];
    const list = [];
    for (let h = hours[0]; h < hours[1]; h++) {
      if (h !== LUNCH_HOUR) list.push({ hour: h, booked: isBooked(iso, h) });
    }
    return list;
  };

  // Next open days, starting tomorrow and skipping closed days.
  const today = new Date();
  const openDays = [];
  for (let i = 1; openDays.length < DAYS_SHOWN && i < 30; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    if (HOURS[d.getDay()]) openDays.push({ date: d, offset: i });
  }

  // Hero: "Next available" chip and the decorative mini calendar.
  const nextSlot = document.getElementById("next-slot");
  for (const { date, offset } of openDays) {
    const free = slotsFor(toISO(date)).find((s) => !s.booked);
    if (free) {
      const label = offset === 1 ? "Tomorrow" : date.toLocaleDateString("en-US", { weekday: "long" });
      nextSlot.textContent = `${label}, ${formatTime(free.hour)}`;
      break;
    }
  }
  const heroDays = document.getElementById("hero-days");
  heroDays.innerHTML = openDays.slice(0, 5).map(({ date }, i) =>
    `<span class="${i === 1 ? "is-on" : ""}">${weekday(date)}<b>${date.getDate()}</b></span>`).join("");

  // ---- Booking form --------------------------------------------------------
  const form = document.getElementById("book-form");
  const daysBox = document.getElementById("days");
  const slotsBox = document.getElementById("slots");
  const success = form.querySelector(".form-success");

  daysBox.innerHTML = openDays.map(({ date }) => {
    const iso = toISO(date);
    const full = date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
    return `<label class="day"><input type="radio" name="day" value="${iso}" aria-label="${full}">` +
      `<span aria-hidden="true">${weekday(date)}<b>${date.getDate()}</b></span></label>`;
  }).join("");

  const selectedDay = () => form.querySelector('input[name="day"]:checked')?.value || "";

  const renderSlots = () => {
    const iso = selectedDay();
    if (!iso) {
      slotsBox.innerHTML = '<p class="hint">Choose a day to see open times.</p>';
      return;
    }
    slotsBox.innerHTML = slotsFor(iso).map(({ hour, booked }) =>
      `<label class="slot"><input type="radio" name="time" value="${formatTime(hour)}"${booked ? " disabled" : ""}>` +
      `<span>${formatTime(hour)}${booked ? '<span class="sr-only"> (booked)</span>' : ""}</span></label>`).join("");
  };
  daysBox.addEventListener("change", () => {
    renderSlots();
    setError(daysBox, "");
  });

  function setError(el, message) {
    const field = el.closest(".field");
    field.querySelector(".error").textContent = message;
    const target = el.matches("input, select") ? el : field.querySelector("input");
    if (target) target.setAttribute("aria-invalid", message ? "true" : "false");
    return !message;
  }

  const checks = [
    () => setError(form.service, form.service.value ? "" : "Please choose a treatment."),
    () => setError(daysBox, selectedDay() ? "" : "Please choose a day."),
    () => setError(slotsBox, form.querySelector('input[name="time"]:checked') ? "" : "Please pick a time."),
    () => setError(form.fullname, form.fullname.value.trim().length >= 2 ? "" : "Please enter your full name."),
    () => setError(form.phone, form.phone.value.replace(/\D/g, "").length >= 10 ? "" : "Please enter a phone number with area code."),
  ];

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = checks.map((check) => check()).every(Boolean);
    if (!ok) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    const time = form.querySelector('input[name="time"]:checked').value;
    const day = fromISO(selectedDay()).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
    const firstName = form.fullname.value.trim().split(" ")[0];
    success.textContent = `You're booked, ${firstName}! ${form.service.value} on ${day} at ${time}. We'll text you a reminder the day before.`;
    success.hidden = false;
    success.focus();
    form.reset();
    form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    renderSlots();
  });
})();
