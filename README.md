# Sport Minute

Sport Minute is a lane desk for one sport word and a count of whole minutes. SPORT_SUM files the Monday-to-Sunday total for each person. If a note contains the whole word pain, that row also files the sentence “Stop and contact a clinician.” The desk does not give coaching cues or injury treatment.

The chosen sum rule includes the pain row. The seeded week is run 20, swim 15, and cycle 10. Run and swim are 35. Cycle contains the whole word pain, so the stop line is on that row only and the filed sum is 45.

Website: https://imrandev.bd

## Features

- **Sport word.** One lowercase word, letters only. The field rejects spaces and numbers so the ledger stays a word, not a sentence.
- **Whole minutes.** Integers from 1 to 1440. A decimal never reaches SPORT_SUM.
- **Monday week.** Each note belongs to the Monday that opens its calendar week. Sunday is the last day of that week.
- **SPORT_SUM.** The job files one total per person per week. Pain rows are included. The stop line is refreshed on the matching rows.
- **sumEnabled.** When the flag is off, a due job skips the write. The last filed sum stays as it was.
- **Roles.** Administrators edit roles and delete users. Staff can read the lane and file sums, and the server refuses role edits and user deletes from staff.
- **CSV.** Members download their notes and week sums. Staff and administrators download the whole lane.
- **Dark and light.** The header keeps white lane lines on track green in both themes. The choice is stored in this browser.

## Stack

Next.js 15 App Router, TypeScript, Tailwind CSS, ESLint, Prisma with SQLite at `prisma/dev.db`, bcryptjs password hashes, and jose HS256 httpOnly session cookies. Middleware guards the desk, the admin screens, and the CSV routes. Roles are ADMIN, STAFF, and USER. Staff cannot edit roles or delete users; those refusals live in the server actions.

There is no Redis, no outbound email, no checkout, no file upload, and no live model call.

## Setup

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

`npm run jobs` processes pending SPORT_SUM rows. The same queue is on the admin jobs screen, with a button that queues the current week and files it. When `sumEnabled` is off, a due job skips the write and leaves the filed sum unchanged. Only an administrator can change that flag.

## Seeded accounts

| Role | Email | Password |
| --- | --- | --- |
| Administrator | admin@sportminute.test | Admin12345! |
| Staff | staff@sportminute.test | Staff12345! |
| Member | user@sportminute.test | User12345! |

The member’s current week files 45. A separate earlier note says the start felt painful and does not receive the stop line, because painful is not the whole word pain. That earlier week files 12 and stays out of the 45.

## Scripts

- `npm run dev` starts the desk
- `npm run build` generates the Prisma client and builds the app
- `npm run jobs` files pending week sums
- `npm run db:seed` resets the SQLite file and asserts the 45-minute rule

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
