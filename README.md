# Khmer Wedding E-Invitation Platform

A complete, production-ready full-stack digital wedding invitation and guest management platform for Cambodian weddings, featuring the celebration of **តារាឌួង & សំ លីដា (Dara Duong & Sam Lyda)**.

---

## 🌟 Key Features

### 1. Public Digital Wedding Invitation (`/km/w/dara-lyda-2026` & `/en/w/dara-lyda-2026`)
- **Cinematic Opening Screen**: Full-screen cover with couple names, wedding date, traditional Khmer gold ornaments, localized "បើកសំបុត្រអញ្ជើញ" (Open Invitation) button with envelope opening transitions and celebratory confetti.
- **Personalized Guest Experience (`/[locale]/i/[token]`)**: Secure token resolution displaying the guest's personalized honorific name, household seating allocation, and personalized greeting.
- **Audio & Music Player**: Floating audio controls with play/pause, volume/mute toggles, song title display, and automatic start upon opening the invitation (strictly adhering to modern browser autoplay policies).
- **Live Countdown Timer**: Real-time days, hours, minutes, and seconds countdown targeting Cambodia time (`Asia/Phnom_Penh`), with Khmer digit formatting.
- **Ceremony Schedule & Itinerary**: Traditional Buddhist monk blessing (`ពិធីសូត្រមន្ត`), fruit procession & ring exchange (`ពិធីសំពះផ្ទឹម`), haircutting ritual (`ពិធីកាត់សក់បង្កក់សិរី`), and banquet reception (`ពិធីពិសាភោជនាហារ និងរាំកម្សាន្ត`).
- **Interactive Venue & Directions**: Mohamongkol Restaurant (Siem Reap), map links, venue address, and contact numbers.
- **Pre-Wedding Photo Gallery & Lightbox**: Responsive photo gallery with high-resolution couple portraits and an interactive full-screen lightbox with captions and touch/keyboard navigation.
- **Interactive RSVP Form**: Full attendance confirmation (Attending, Declined, Undecided), seat count selection bounded by permitted limits, meal preferences, and heartfelt wishes.
- **ABA Bank KHQR Digital Wedding Gift**: Official ABA KHQR scan card for Sam Lyda (KHR Account: `019 809 376`, USD Account: `019 809 380`) with one-click copy account numbers.
- **Live Wedding Guestbook**: Board where guests can leave blessings and congratulatory messages.
- **Add to Calendar & Share**: 1-click addition to Google Calendar and Apple Calendar (.ics), plus instant sharing to Telegram and link copying.
- **Appreciation & Apology Section**: Traditional Khmer parental blessing, gratitude, and formal apology message.

### 2. Admin Back Office (`/admin/dashboard`)
- **Authentication & RBAC**: Secure credentials login (`admin@lyda-wedding.com` / `Password123!`), HTTP-only cookie sessions, signed tokens, and role-based permissions (`SUPER_ADMIN`, `WEDDING_OWNER`, `CHECKIN_STAFF`).
- **Real-Time KPI Dashboard**: Metrics for Total Invited, Total Invitations, Confirmed Attendees, Expected Attendees, Declined, Undecided, Checked-in count, and Response Rate progress bars.
- **Comprehensive Guest Management CRUD (`/admin/guests`)**: Search guests in Khmer and English, filter by group and RSVP status, generate individual QR codes, copy personalized links, and manage seat limits.
- **Bulk CSV / Spreadsheet Import (`/admin/guests/import`)**: Downloadable template, copy-paste or file upload, live table preview with row-level validation, and duplicate phone/name detection.
- **UTF-8 BOM CSV Export**: Export full guest list with invitation URLs and RSVP status, perfectly formatted for Microsoft Excel with Khmer Unicode characters.
- **RSVP Management Center (`/admin/rsvps`)**: Real-time response tracking, status filters, and admin capability to record/update responses on behalf of guests.
- **Wedding Day Check-In (`/admin/check-in`)**: Fast search by name or token, QR code scanner integration, arriving attendee counter, duplicate check-in prevention, and instant undo capability.
- **Ceremony Schedule Editor (`/admin/events`)**: Add, edit, reorder, and remove ceremony timeline items.
- **Media Asset Manager (`/admin/gallery`)**: Upload and manage pre-wedding photos with bilingual captions and custom sorting.
- **Wedding Settings & Theme Customization (`/admin/settings`)**: Configure couple names, parents' names, date & time, theme colors, background music, and ABA KHQR accounts.
- **Analytics & Reports (`/admin/reports`)**: Executive summaries, group distribution breakdown, and audit log history.

---

## 🛠️ Technology Stack

- **Framework**: Next.js 16 (App Router) with React 19 & TypeScript 5
- **Styling**: Tailwind CSS v4 & Vanilla CSS Design System with Khmer Gold & Royal Ruby accents
- **Database & ORM**: SQLite (zero-config, high-performance, file-based ACID database in `prisma/dev.db`, seamlessly switchable to PostgreSQL via `DATABASE_URL`) with Prisma ORM
- **Icons**: Lucide React
- **QR Codes**: `qrcode` library
- **Animations**: Canvas Confetti, CSS floating flower petals, and gold shimmer keyframes
- **Audio**: Web Audio API and HTML5 Audio

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js >= 20 (v22.9.0 recommended)
- npm >= 10

### 2. Environment Setup
The `.env` file is pre-configured with:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="lyda-wedding-super-secret-jwt-key-2026-cambodia"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Database Migration & Seed
Run Prisma to sync the database schema and seed the initial authentic wedding data:
```bash
npx prisma db push
node scripts/seed.mjs
```

### 4. Running the Application
To run in development mode:
```bash
npm run dev
```

To run the optimized production server:
```bash
npm run build
npm run start
```
The application will be live at `http://localhost:3000`.

---

## 🔑 Demo Access & Links

### Public E-Invitations:
- **General Public Invitation (Khmer)**: [http://localhost:3000/km/w/dara-lyda-2026](http://localhost:3000/km/w/dara-lyda-2026)
- **General Public Invitation (English)**: [http://localhost:3000/en/w/dara-lyda-2026](http://localhost:3000/en/w/dara-lyda-2026)
- **Personalized VIP Guest (H.E. Vibol Tep)**: [http://localhost:3000/km/i/vibol-tep-vip](http://localhost:3000/km/i/vibol-tep-vip)
- **Personalized Family Guest (Sokha Meng & Family)**: [http://localhost:3000/km/i/sokha-meng-family](http://localhost:3000/km/i/sokha-meng-family)

### Admin Back Office:
- **URL**: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
- **Email**: `admin@lyda-wedding.com`
- **Password**: `Password123!`

---

## 🧪 Automated Testing

Run the automated test suite covering token generation, date formatting, database transactions, RSVP updates, and check-in constraints:
```bash
node tests/run_tests.mjs
```
