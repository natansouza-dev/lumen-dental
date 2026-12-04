# Lumen Dental Studio

A website for a (fictional) family dental clinic in Denver, Colorado.
Built as a portfolio project to show what a modern, friendly clinic site can look like.

**Live demo:** https://natansouza-dev.github.io/lumen-dental/

## Features

- Editorial, premium look: Fraunces + Inter, warm ivory and deep ink palette
- Hero with a product-style booking card and a live "Next available" chip calculated from opening hours
- Treatments in a bento grid with transparent self-pay prices and a membership plan
- Patient app preview: next visit, treatment plan progress and text reminders
- Online booking: pick a treatment, one of the next 10 open days and a free time slot
  - Weekends are skipped, lunch break is skipped, and some slots show as already booked
  - Client-side validation with clear error messages and focus management
- First-visit timeline, team, reviews, accessible FAQ (native `<details>`) and map
- Semantic HTML, skip link, keyboard-friendly radio groups, visible focus states, `Dentist` structured data
- Respects `prefers-reduced-motion`

## Tech

Plain HTML, CSS and JavaScript. No framework and no build step.

## Run locally

```bash
python3 -m http.server 8000
```

## Notes

Lumen Dental Studio is not a real clinic. The team, reviews, prices, phone number and email are placeholders.
Bookings are not sent anywhere; a real project would connect the form to a scheduling API or backend.

---

Designed and built by [Natan Souza](https://github.com/natansouza-dev).
