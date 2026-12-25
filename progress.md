# Hi Atithi: progress

Hotel website builder with booking and front desk software. Nepal first.

Last updated: 2026-12-25

## Stack

Next.js 16, React 19, Tailwind 4, shadcn, TanStack Query, nuqs, zod, react-hook-form, Hono (`/api/v1`) with RPC client, Drizzle, Neon, Better Auth, ImageKit.

Feature code lives in `features/<feature>/{api,client,components,pages}`.

## Working with real data

| Area | What works |
| --- | --- |
| Auth | Email and password, Google sign in, change password, sessions |
| Organization | Onboarding, profile create and update |
| Images | Upload and delete through ImageKit, max 5 MB |
| Properties | List, add, edit, delete, cover photo, amenities |
| Floors | List, add, edit, delete, floor plan view |
| Room types | List, add, edit, delete, up to 10 photos, amenities |
| Rooms | List, add, edit, delete, filters, floor plan view |
| Venues | List, add, edit, delete, up to 10 photos |

## UI only (dummy data)

- Overview, dashboard, analytics, reports
- Reservations, calendar, availability, rate plans
- Guests, payments, invoices, billing and plans
- Housekeeping, maintenance, hall bookings
- Inbox, automation, notifications, search
- Website builder, integrations, settings
- Staff, team members, activity log
- Forgot and reset password

The dashboard, calendar, reservations, availability, rates and website screens still use sample rooms and room types.

## Also done

- Landing page
- Glass design across the app: colours and the `panel` and `glass` utilities are in `app/globals.css`, background pictures are `public/scene.webp` and `public/scene-soft.webp`
- Dialog forms with icons and placeholders
- shadcn ScrollArea in place of native scrollbars

## Not decided or not included

- No payment gateway yet
- No Airbnb or Booking.com connection

## Next (suggested)

1. Reservations schema and API, so rooms can show guests
2. Rate plans and availability
3. Guests

## Change log

- 2026-12-25: Added a photo uploader to the venue form (sample data, not uploaded).
- 2026-12-25: Venues moved to the database: schema, photo list, API and client.
- 2026-12-25: Redesigned the whole UI in a glass style. No change to API, data or routes. Side menu regrouped, larger text, status colours defined, landing screenshots retaken as `public/landing/app-*.webp`.
- 2026-12-25: Added rooms API and page, floor schema, API and page, room type cards.
