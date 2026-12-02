// Lumen Dental Studio - dependency-free interactions.

(() => {
  // Mobile navigation
  const toggle = document.querySelector(".nav-toggle");
  const links = document.getElementById("nav-links");
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    links.classList.toggle("open", !open);
  });
  links.addEventListener("click", (e) => {
    if (e.target.closest("a")) {
      toggle.setAttribute("aria-expanded", "false");
      links.classList.remove("open");
    }
  });

  // Reveal on scroll
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // ---- Booking ------------------------------------------------------------
  // Opening hours per weekday (0 = Sunday). Null means closed.
  const HOURS = { 1: [8, 19], 2: [8, 19], 3: [8, 19], 4: [8, 19], 5: [8, 15] };

  const toISO = (d) => {
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };
  const formatTime = (h) => `${h % 12 || 12}:00 ${h < 12 ? "AM" : "PM"}`;

  // Pseudo-random but stable "booked" slots, so the demo looks realistic.
  const isBooked = (iso, hour) => {
    const seed = [...iso].reduce((a, c) => a + c.charCodeAt(0), 0) + hour * 7;
    return seed % 5 === 0;
  };

  const slotsFor = (iso) => {
    const date = new Date(`${iso}T00:00`);
    const hours = HOURS[date.getDay()];
    if (!hours) return [];
    const list = [];
    for (let h = hours[0]; h < hours[1]; h++) {
      if (h === 12) continue; // lunch break
      list.push({ hour: h, booked: isBooked(iso, h) });
    }
    return list;
  };

  // "Next available" badge in the hero
  const nextSlot = document.getElementById("next-slot");
  const now = new Date();
  for (let i = 1; i < 14; i++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const free = slotsFor(toISO(day)).find((s) => !s.booked);
    if (free) {
      const label = i === 1 ? "Tomorrow" : day.toLocaleDateString("en-US", { weekday: "long" });
      nextSlot.textContent = `${label}, ${formatTime(free.hour)}`;
      break;
    }
  }

  const form = document.getElementById("book-form");
  const dateInput = form.date;
  const slotsBox = document.getElementById("slots");
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  dateInput.min = toISO(tomorrow);

  const renderSlots = () => {
    const iso = dateInput.value;
    slotsBox.innerHTML = "";
    if (!iso) {
      slotsBox.innerHTML = '<p class="hint">Choose a date to see open times.</p>';
      return;
    }
    const slots = slotsFor(iso);
    if (!slots.length) {
      slotsBox.innerHTML = '<p class="hint">We\'re closed on weekends. Please pick a weekday.</p>';
      return;
    }
    slots.forEach(({ hour, booked }) => {
      const label = document.createElement("label");
      label.className = "slot";
      label.innerHTML = `<input type="radio" name="time" value="${formatTime(hour)}" ${booked ? "disabled" : ""}>
        <span>${formatTime(hour)}${booked ? '<span class="sr-only"> (booked)</span>' : ""}</span>`;
      slotsBox.appendChild(label);
    });
  };
  dateInput.addEventListener("change", renderSlots);

  const setError = (el, message) => {
    const field = el.closest(".field");
    field.querySelector(".error").textContent = message;
    if (el.setAttribute) el.setAttribute("aria-invalid", message ? "true" : "false");
    return !message;
  };

  const checks = [
    () => setError(form.service, form.service.value ? "" : "Please choose a service."),
    () => {
      const v = dateInput.value;
      if (!v) return setError(dateInput, "Please choose a date.");
      if (v < dateInput.min) return setError(dateInput, "Please choose a date from tomorrow on.");
      if (!slotsFor(v).length) return setError(dateInput, "We're closed that day.");
      return setError(dateInput, "");
    },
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
    const day = new Date(`${dateInput.value}T00:00`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
    const success = form.querySelector(".form-success");
    success.textContent = `You're booked, ${form.fullname.value.trim().split(" ")[0]}! ${form.service.value} on ${day} at ${time}. We'll text you a reminder the day before.`;
    success.hidden = false;
    form.reset();
    form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    renderSlots();
  });
})();
