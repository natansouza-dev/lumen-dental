# Lumen Dental Studio

A website for a (fictional) family dental clinic in Denver, Colorado.
Built as a portfolio project to show what a modern, friendly clinic site can look like.

**Live demo:** https://natansouza-dev.github.io/lumen-dental/

## Features

- Responsive, mobile-first layout with an animated hero illustration
- "Next available" badge calculated from the clinic's opening hours
- Online booking: choose a service, a date and an open time slot
  - Weekends are closed, lunch break is skipped, and some slots show as already booked
  - Client-side validation with clear error messages and focus management
- Services, first-visit steps, team and an accessible FAQ (native `<details>`)
- Semantic HTML, skip link, keyboard-friendly time slots, visible focus states
- Respects `prefers-reduced-motion`

## Tech

Plain HTML, CSS and JavaScript. No framework and no build step.

## Run locally

```bash
python3 -m http.server 8000
```

## Notes

Lumen Dental Studio is not a real clinic. The team, phone number and email are placeholders.
Bookings are not sent anywhere; a real project would connect the form to a scheduling API or backend.

---

Designed and built by [Natan Souza](https://github.com/natansouza-dev).
