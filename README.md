# Monnet QA Challenge — Playwright + TypeScript

Automation suite built with **Playwright + TypeScript** that validates API and Web flows using dynamic data read directly from an Excel file.

This project covers:

- API automation (PokeAPI + jsonplaceholder)
- Web automation (Wikipedia navigation + image download)
- Dynamic test generation from Excel
- Secure environment handling with hashed secret logging
- Multi-browser execution (Chromium, Firefox, WebKit)

---

## 📦 Tech Stack

- Playwright
- TypeScript
- Node.js
- dotenv (environment configuration)
- xlsx (Excel reader)

---

## ⚙️ Requirements

- Node.js 18+ (recommended)
- npm
- Playwright browsers installed

---

## 🚀 Installation

Clone the repository and install dependencies:

```bash
npm install
npx playwright install

```

---

## 🧪 How to Run Tests

Below are common commands for running tests and viewing reports. You can prefix any command with `ENV=CERT` to run tests with the CERT configuration (default is QA).

### Run all tests

```bash
npm test
```

### Run only API tests

```bash
npm run test:api
```

### Run only web UI tests

```bash
npm run test:web
```

### Debug a specific test (example: Excel-driven)

```bash
npm run test:debug
```

### Run tests with the CERT environment

```bash
ENV=CERT npm test
```

### Launch Playwright Test UI (for interactive test viewing)

```bash
npx playwright test --ui
```

### Run tests with browser window visible

```bash
npx playwright test --headed
```

### View the HTML test report

```bash
npm run report
```
