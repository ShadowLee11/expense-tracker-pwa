# FinPulse - Local-First Expense Tracker & Budget PWA

A modern, responsive, local-first personal finance PWA built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Recharts**.

## Features

- **Income & Expense CRUD**: Manage all personal cash inflows and outflows easily.
- **Custom Categories**: Group transactions with custom color tags.
- **Monthly Budgets**: Set spending limits per category with dynamic progress indicators and warning states.
- **Visual Breakdown Charts**: Interactive Recharts pie and bar charts for visual expense and income analysis.
- **Monthly Reports**: Easily switch between months and review financial summaries.
- **CSV Export**: Export your monthly transaction records to CSV instantly.
- **Local-First Persistence**: Data stored securely in browser `localStorage` with zero paid cloud dependency or API keys required.
- **PWA Ready**: Manifest and Service Worker setup for offline usage and PWA installation.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Testing**: Vitest + React Testing Library

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run development server:
   ```bash
   npm run dev
   ```
3. Run tests:
   ```bash
   npm test
   ```
4. Build production:
   ```bash
   npm run build
   ```
