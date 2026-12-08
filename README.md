# Sunridge Medical Center

A warm-minimal hospital booking page built with plain HTML, CSS, and JavaScript for a JavaScript basics course. Fixed dark sidebar navigation with a scrolling content pane, cream and terracotta styling, no frameworks, no build step.

## Run

Open `index.html` in your browser, or open this folder in VS Code and use **Open with Live Server** on `index.html`. No installation, internet connection, or database is needed.

## Files

- `index.html`: fixed sidebar (logo, nav, hours, booking button) plus the scrolling pane — hero with hours panel, statistics strip, department and doctor sections, booking form with receipt-style summary, and footer. On phones the sidebar collapses into a top bar.
- `style.css`: cream + terracotta palette with responsive phone/tablet layouts and reduced-motion support.
- `script.js`: variables, department and doctor object arrays, render functions, specialty filters, fee lookup, form validation, and booking confirmation. It also demonstrates the **factory pattern** (`createBooking`) for creating booking objects and the **singleton pattern** (`bookingStore`) for keeping one shared, private booking list during the browser session.

## Behavior notes

- Outpatient hours are 8:00 AM to 6:00 PM; the status, date, and year use the browser's current local time.
- Bookings are demonstration data held only in memory and cleared on reload.
- The booking factory creates each booking with the same fields; the singleton store is the one shared place that keeps those bookings for this page session.
- A successful booking shows its reference (`SMC-` prefix), patient, department, date, and fee, and increments the patient counter. It does not make a real appointment.
