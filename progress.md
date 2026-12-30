# Hi Atithi: progress

Hotel website builder with booking and front desk software. Nepal first.

Last updated: 2026-12-28

## Stack

Next.js 16, React 19, Tailwind 4, shadcn, TanStack Query, nuqs, zod, react-hook-form, Hono (`/api/v1`) with RPC client, Drizzle, Neon, Better Auth, ImageKit.

Feature code lives in `features/<feature>/{api,client,components,pages}`.

## Working with real data

| Area                         | What works                                                                                                             |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Auth                         | Email and password, Google sign in, change password, sessions                                                          |
| Organization                 | Onboarding, profile create and update                                                                                  |
| Images                       | Upload and delete through ImageKit, max 5 MB                                                                           |
| Properties                   | List, add, edit, delete, cover photo, amenities                                                                        |
| Floors                       | List, add, edit, delete, floor plan view                                                                               |
| Room types                   | List, add, edit, delete, up to 10 photos, amenities                                                                    |
| Rooms                        | List, add, edit, delete, filters, floor plan view                                                                      |
| Venues                       | List, add, edit, delete, up to 10 photos                                                                               |
| Rate plans                   | List, add, edit, delete, prices per room type                                                                          |
| Date prices                  | Set or clear a room type price for any dates, 14 day view                                                              |
| Booking assistant settings   | Load and save per property. Answers on Messenger, Instagram and WhatsApp                                                                  |
| Facebook Messenger and Inbox | Connect a Page, incoming messages, replies and conversation status. The assistant answers. Needs the Meta webhook setup |
| Team and roles               | Owner and Admin work everywhere. Manager, Accountant or Member is set for each property. Invite link, change, remove. Rules are in `features/member/permissions.ts` |
| Credits                      | Plan credits each month, top-ups added by an admin, one credit for each AI reply, usage list on Billing |
| Guests                       | List, search, add, profile with bookings and payments, VIP flag, staff notes                                           |
| Reservations                 | Booking form, list, detail, calendar, dashboard arrivals, check in and out, payments. Prices are locked at booking     |
| Dashboard                    | Tonight's figures, 14 night occupancy and revenue chart, waiting chats, today's stays, rooms now, room types |
| Portfolio                    | Overview, occupancy calendar and analytics across properties |
| Reports                      | 12 months of revenue, occupancy and rate, booking lead time, guest nationality |
| Payments and invoices        | List with search and filters, record a payment, invoice page |
| Housekeeping                 | Rooms by cleaning status, move to the next status. No cleaner assignment |
| Website builder              | Template, content, booking engine, SEO and publish state are saved. Opens at `/s/<slug>`; subdomain and own domain are rewritten to it       |
| Maintenance                  | List, search, report an issue, assign, change status                                                   |
| Venue bookings               | Book a hall, list and search                                                                           |
| Inbox templates and replies  | Add, edit, delete, search, send from a chat, WhatsApp approval                                                                              |
| Notifications                | New booking, payment, venue booking, maintenance issue and guest message. Read state is shared          |
| Settings                     | Saved per property. The assistant uses policies and times. Taxes, notifications and security are not applied yet                    |
| Staff                        | Real members, invite dialog                                                                            |
| Instagram, WhatsApp, Gmail   | Connect, receive and reply in the Inbox. Gmail is answered by staff only |
| Knowledge                    | List, search, add, edit, delete. Split and embedded with Voyage, searched by the assistant |
| Chat intents                 | All connected. Holds a room, finds own bookings, venues, hands cancellations to staff |
| Photos and voice             | Read with Muse in chat, and at `/media/image` and `/media/audio` |
| Subscriptions                | Hardcoded plans, payment reference, approved by an admin |
| Admin                        | `/a/admin/dashboard` figures, plus add, edit and delete for organizations, subscriptions, users, payments, credits, ledger and all data. Role checked in `proxy.ts` and the API |
| PostHog                      | Page views, errors, AI cost and time. No guest text is sent |
| Legal pages                  | `/privacy-policy`, `/terms`, `/refund-policy` |

## Not built (screens show an empty state or a "not connected" message)

- Activity log, automation rules
- Plan limits and credits are shown but not enforced
- TikTok
- Sending the password reset email (needs `sendResetPassword` in `lib/auth.ts`)
- Print card, send invoice, send payment reminders, archive property

## Environment variables added on 2026-12-27

- `META_VERIFY_TOKEN`: any random text, the same in the Meta webhook settings. Webhook address `/api/v1/webhook/meta`
- `WHATSAPP_CONFIGURATION_ID`
- `INSTAGRAM_CONFIGURATION_ID`, `INSTAGRAM_REDIRECT_URI` (`/api/v1/integrations/instagram/callback`)
- `GMAIL_REDIRECT_URI` (`/api/v1/integrations/gmail/callback`), `GMAIL_PUBSUB_TOPIC`
- `GMAIL_WEBHOOK_AUDIENCE`, `GMAIL_WEBHOOK_ACCOUNT`: from the Pub/Sub push subscription to `/api/v1/webhook/gmail`
- `CRON_SECRET`: random text, used by `/api/v1/cron/integrations`
- `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`

## Also done

- Landing page
- Flat white design across the app: colours and the `panel` and `glass` utilities are in `app/globals.css`
- Dialog forms with icons and placeholders
- shadcn ScrollArea in place of native scrollbars

## Not decided or not included

- No payment gateway yet. Subscriptions are approved by hand
- No Airbnb or Booking.com connection

## Next (suggested)

1. Availability: closed dates and rooms to sell
2. Booking confirmation and thank-you SMS (later)

## Change log

- 2026-12-28: Footer icons are now Instagram, Facebook, WhatsApp and TikTok only; YouTube removed (new migration, applied).
- 2026-12-28: Footer social links show as logos (added simple-icons).
- 2026-12-28: Hotel website footer rebuilt (booking prompt, link columns, contact icons) with Facebook, Instagram, TikTok and YouTube links set in the editor (new migration, applied).
- 2026-12-28: Website editor takes a logo, shown as logo, logo and name, or name only (new migration, applied).
- 2026-12-28: Website editor sets the WhatsApp number, phone, email, address and map location (new migration, applied); the site has a floating WhatsApp button.
- 2026-12-28: Hotel website has About and Contact pages, its booking form uses shadcn date pickers, and pages are wider.
- 2026-12-28: Hotel website amenities are now an icon list, and the scroll progress line is gone.
- 2026-12-28: Hotel website sections now share one width and left edge (no edge-to-edge bands), with darker small text and larger tap areas.
- 2026-12-28: Hotel website animations now use Motion, with frosted glass panels on the header, booking forms, room cards, amenities and testimonials.
- 2026-12-28: Demo website at `/s/<slug>/demo` with a made-up hotel and Unsplash photos.
- 2026-12-28: Hotel website rebuilt as a full site (booking request by WhatsApp or email, about, rooms, amenities, venues, gallery, testimonials, questions). Every section has its heading and switch in the website editor. Migration adds the `amenities`, `venues` and `info` columns.
- 2026-12-28: Redesigned the hotel website with animations and a venues section. Gallery has its own page (`/s/<slug>/gallery`) with named photo sections set in the editor.
- 2026-12-28: Removed the site preview from the Website overview page.
- 2026-12-28: The Website page links to /s/<slug>. Subdomain rewriting stays in proxy.ts for production.
- 2026-12-28: Admin can add and fully edit organizations (renamed from Hotels) and subscriptions.
- 2026-12-28: Admin > All data adds, edits and deletes rows in every table except logins.
- 2026-12-28: New landing and sign in screenshots of the current dashboard, taken with temporary demo data.
- 2026-12-28: Admin can add, edit and delete: hotels (no create), users (no create), payments, credits and credit ledger entries. New Credits and Credit ledger pages.
- 2026-12-28: Landing, pricing, terms and refund wording now say we set up each hotel's free trial. No fixed 14 days.
- 2026-12-28: No automatic trial. A hotel without a paid plan is blocked until our admin gives it a trial (Admin > Hotels). Upgrade card in the owner sidebar.
- 2026-12-28: Each published website opens at <slug>.<app domain> and on a custom domain saved on the Website page. The domain and a wildcard are added in Vercel by hand.
- 2026-12-28: An invite creates the account (user.isClaimed false) and the invited person sets a password from the link. The public website closes when the plan ends.
- 2026-12-28: Properties have a slug, and a published website opens at /s/<slug>. Migration applied.
- 2026-12-28: Website sections keep photo file ids (top, about) and there is a gallery section. Unused-photo cleanup keeps them.
- 2026-12-28: One website template (Haven) with scroll reveals and four saved colours. The editor is a form with a template selector. Content moves to website_content. Migration applied.
- 2026-12-28: Added the website_content table and type, shared by every template. The editor still saves to website.content.
- 2026-12-27: Plan limits for properties, rooms and team members are enforced when adding. A trial has the Growth limits. Nothing is removed after a downgrade.
- 2026-12-27: A trial gets 10 credits.
- 2026-12-27: Roles for each property. Every API route checks the role with `requireAccess`, menus and buttons follow it. People join with an invite link.
- 2026-12-27: `credit` and `credit_usage` tables. With no credits left the assistant hands chats to the team. SMS and WhatsApp promotions have a price but no feature yet.
- 2026-12-27: When a trial or plan ends, everything is locked and `/plan-expired` opens. Guest messages are still saved.
- 2026-12-27: Instagram connects with Meta's Unified login. It uses `META_APP_ID`, `META_APP_SECRET` and `INSTAGRAM_CONFIGURATION_ID`. The separate Instagram app id and secret are gone.
- 2026-12-27: Clicks are tracked in PostHog. The main buttons have a name in the `button` property.
- 2026-12-27: `ai_calls` table removed. PostHog records every AI call, Voyage included.
- 2026-12-27: Migrations for all of this are already generated. Run `pnpm install && pnpm db:migrate`.
- 2026-12-27: Templates can be sent from a chat with the guest's details filled in, and sent to WhatsApp for approval. Subscribe the Meta webhook to `messages` and `message_template_status_update`.
- 2026-12-27: The assistant also reads the older message a guest replies to.
- 2026-12-27: Files with keys are marked `server-only`. Deprecated packages and options replaced.
- 2026-12-27: Gmail uses the Google SDK (`@googleapis/gmail`), `mailparser` to read emails and `nodemailer` to write replies. Attachment names show in the Inbox.
- 2026-12-27: Instagram, WhatsApp and Gmail connections. One Meta webhook for three apps, one for Gmail.
- 2026-12-27: Remaining chat intents, knowledge base, photo and voice reading.
- 2026-12-27: Subscriptions, admin pages, legal pages, PostHog. Developer API and webhook pages removed.
- 2026-12-27: Confirming an expired hold no longer double books a room. The booking form checks the number of children.
- 2026-12-27: Voyage key is read from `VOYAGE_API_KEY`, as in `.env`.
- 2026-12-27: Guest messages show in notifications, one unread per chat, read when the chat is opened (run `pnpm db:generate && pnpm db:migrate`).
- 2026-12-27: Guest page is wider and id segments in breadcrumbs read "Details".
- 2026-12-27: Prices page has room type search and 10 per page. `/price` is paginated and each room type carries its date prices.
- 2026-12-27: New reservation and new venue booking pickers have search and load 10 at a time.
- 2026-12-27: Inner pages have a round back button, narrower layouts and skeletons shaped like each page.
- 2026-12-27: Notifications table and bell popover (run `pnpm db:generate && pnpm db:migrate`).
- 2026-12-27: Maintenance, venue bookings, templates, quick replies, settings, website and staff moved from sample data to the database. New tables need a migration.

- 2026-12-27: Flat design across the app: white pages, bordered cards, plain sidebar and header. New dashboard layout.
- 2026-12-27: Dashboard, portfolio, reports, payments, invoices and housekeeping read real data (`/dashboard`, `/portfolio`, `/report`, `/payment`). Sample data files for them are deleted.
- 2026-12-27: The public website chat page, embed card and `websiteChat` setting are removed (run `pnpm db:generate && pnpm db:migrate`).
- 2026-12-27: Room type search includes a rate plan discount only when the assistant is allowed to offer discounts.
- 2026-12-27: Seeded 4 rate plans on the test property, linked to all 5 room types.
- 2026-12-27: Seeded the test property with 3 more floors, 4 room types and 14 rooms.
- 2026-12-27: Bookings charge extra adults (beyond the room's adults) and every child per night.
- 2026-12-27: A room type now overrides only a rate plan's extra per night (no more fixed price), so date prices always apply.
- 2026-12-27: On the room type form, a rate plan's fixed price sits under the plan with a short explanation.
- 2026-12-27: Renamed a rate plan's own room type price to fixedNightlyPrice.
- 2026-12-27: Room type search loads each linked rate plan name from the rate plan, not from the join row.
- 2026-12-27: A pending hold stores holdExpiresAt. Availability ignores a hold after that time. Confirming a hold clears it.
- 2026-12-27: The assistant's room search takes check-in and check-out dates and reports how many rooms are free.
- 2026-12-27: A room type can load its reservations through the room type relation.
- 2026-12-27: A room can load its reservations through the room relation.
- 2026-12-27: A guest who is still unclear after being asked is handed to the team again (type error fixed).
- 2026-12-27: Renamed unclear columns (basePrice, nightlyPrices, paidAmount, panNumber and others) and moved fixed lists to Postgres enums, except in auth.
- 2026-12-27: Least-busy assignment counts each member's conversations with a subquery.
- 2026-12-27: Member list and save check properties in the routes that use them.
- 2026-12-27: Property routes load the property once, and member access is checked in the same query as the conversation or connection.
- 2026-12-27: requireProperty loads the route property, then requireMemberProperty checks member access.
- 2026-12-27: requireMemberProperty reads only the property id on the route.
- 2026-12-27: requireMemberProperty no longer looks up an integration id.
- 2026-12-27: Property access is checked in requireMemberProperty: the organization owner, or a member linked to that property.
- 2026-12-27: Member assignment looks up eligible members with the query API.
- 2026-12-27: Member assignment checks property access in the queries that pick a member.
- 2026-12-27: Property access checks live in the routes that use a member's property list.
- 2026-12-27: A team member can manage several properties through member_property.
- 2026-12-27: Added the member_property table so a team member can be linked to properties.
- 2026-12-27: Talk to human assigns an active team member, including members who cover every property.
- 2026-12-27: Conversations can store an assigned team member (assignedMemberId); nothing sets it yet.
- 2026-12-26: Rooms info binds get_room_types with tool choice auto and runs the tool calls itself.
- 2026-12-26: Rooms info uses tool structured output so tool calls are not parsed as JSON replies.
- 2026-12-26: Chat model timeout raised to 30 seconds so intent classification can finish.
- 2026-12-26: Room type tool filters are required and nullable so the rooms info model can call them.
- 2026-12-26: Chat history loads the last 5 messages from the database.
- 2026-12-26: Room type schemas match the database tables; create and update extend them with photos and rate plans.
- 2026-12-26: Moved the room type rate plan fields into their own schema.
- 2026-12-26: Added the unclear intent: the assistant asks the guest what they meant.
- 2026-12-26: Room type chat lookup applies typed Drizzle filters and returns image ids and rate plans.
- 2026-12-26: Added the room_info chat intent (it only logs for now).
- 2026-12-26: Chat models import `chatModel` from `lib/chat/model.ts`.
- 2026-12-26: Chat POST passes the loaded conversation, its property and that property's assistant.
- 2026-12-26: Chat POST uses the saved assistant only; a missing assistant returns not found.
- 2026-12-26: Renamed the generic chat response schema to the greeting chat response schema.
- 2026-12-26: Renamed the generic chat model to the greeting model.
- 2026-12-26: `chat` takes the create-message fields instead of separate text, reply and type arguments.
- 2026-12-26: Chat POST loads the conversation once and passes the property and assistant into `chat`.
- 2026-12-26: Dropped the unused chat and chat_message tables.
- 2026-12-26: The assistant can be turned on or off per property; when off it sends no automatic replies.
- 2026-12-26: Past Redis messages pick id, content, role, createdAt and replyToId from the message record.
- 2026-12-26: Greeting replies are saved with `createMessage`.
- 2026-12-26: Renamed the cheap chat model to the generic model.
- 2026-12-26: Added one file per chat intent in lib/chat/intents (they only log for now).
- 2026-12-26: Fixed the type errors in processChat; a chat's type is now updated from the guest's intent.
- 2026-12-26: Removed the blurred picture behind the app; pages use the plain background colour and loading blocks are light grey. Landing screenshots retaken as `public/landing/screen-*.webp`. `public/scene-soft.webp` and `public/landing/app-*.webp` deleted.
- 2026-12-26: The test chat box no longer greys out while a message is sending.
- 2026-12-26: Intent classification logs the model name from the AI message metadata.
- 2026-12-26: Added a test chat at /properties/:propertyId/chat that sends as the guest through the chat API, with a New conversation button. The website chat still shows sample replies.
- 2026-12-26: Added POST /chat (saves a message through the chat function) and GET /chat/:conversationId.
- 2026-12-26: Added the failed message status; a refused reply stays in the chat.
- 2026-12-26: Added the processed message status.
- 2026-12-26: Chat processing joins pending message text into one string.
- 2026-12-26: Chat processing marks each pending message by its id.
- 2026-12-26: Messages have is_read. Unread chats are marked in the Inbox list until opened.
- 2026-12-26: Message status is now pending, processing or completed.
- 2026-12-26: Messages have a status (received, processing, sent, delivered, read, failed), shown under team replies.
- 2026-12-26: Price grid, calendar and free-room picker load everything for their dates, not just 10 rows.
- 2026-12-26: Fixed the API failing in the dev server, and Inbox requests failing for the owner.
- 2026-12-26: Every list asks for 10 rows with page controls on the screens; search and filters run on the server. Dropdowns, calendar and price grid see only the first 10. Floors come with their rooms.
- 2026-12-26: List APIs return pages of rows. The Inbox loads an open chat's messages separately and has a New conversation button.
- 2026-12-26: Inbox query options are written in the queries that use them.
- 2026-12-26: Inbox shows real conversations, sends Messenger replies and saves Waiting / Open / Closed. Templates and quick replies are still samples.
- 2026-12-26: Removed the chat test page; Inbox is the screen for conversations.
- 2026-12-26: Chat POST validates the JSON body before sending a message.
- 2026-12-26: Conversation and message create, read, update and delete functions in `lib/chat`.
- 2026-12-26: `createConversation` returns the conversation record, not the inbox screen type.
- 2026-12-26: Zod schemas for conversations and messages in `features/conversation/schema.ts` and `features/message/schema.ts`.
- 2026-12-26: Messages record their type (text, image, voice, video, file, link) and the message they reply to; the Meta webhook fills both.
- 2026-12-26: `intent` on `messages` and `ai_calls` is a database enum (`chat_intent`).
- 2026-12-26: Chat test page moved to `/properties/:propertyId/chat`, inside the dashboard.
- 2026-12-26: `/chat` test page with sample guest messages; replies are still samples.
- 2026-12-26: Facebook callback only saves the Page; subscribing happens from the Connect button.
- 2026-12-26: The connected Facebook Page has a Connect / Reconnect button for the message subscription.
- 2026-12-26: One Facebook Page per property, checked by the API; the connect button hides once a Page is connected.
- 2026-12-26: All API routes take `propertyId` in the path instead of the query; Facebook connect accepts one Page at a time.
- 2026-12-26: Connections are listed at `/api/v1/integrations/:propertyId`.
- 2026-12-26: Removed the mountain picture from the landing, auth and onboarding pages. Auth pages are now a form beside a brand panel with the dashboard picture. `public/scene.webp` deleted.
- 2026-12-26: Integrations shows real connection status; sample entries and the fake messaging and email forms are removed.
- 2026-12-26: Facebook subscribe requests are written in the two routes that use them.
- 2026-12-26: `integrations.connected` flag and a route to subscribe a Facebook Page again.
- 2026-12-26: Facebook Messenger: connect route mounted and fixed, disconnect, signed webhook (`/api/v1/webhook/meta`), Page list on the integration screen.
- 2026-12-26: Facebook connect is `/:propertyId/connect`.
- 2026-12-26: Member middleware loads the active team member, and `requireRole` checks their role.
- 2026-12-26: Facebook property access is checked in the connect and callback handlers.
- 2026-12-26: Facebook connect remembers the property in a cookie, allows only an owner or admin, and reports a Page already used by another property.
- 2026-12-26: Facebook token requests send the Meta app id and secret directly.
- 2026-12-26: `requireProperty` stores the property on the request context.
- 2026-12-26: Facebook Page connect saves the Messenger integration with Drizzle instead of raw SQL.
- 2026-12-26: Database tables for conversations, messages, integrations, knowledge chunks and AI calls; pgvector enabled.
- 2026-12-26: The organization owner is saved as a member with the Owner role, on creation and for existing organizations.
- 2026-12-26: Booking assistant extra instructions limited to 150 words, with a live count.
- 2026-12-26: TikTok listed on Integrations as "Coming soon".
- 2026-12-26: Booking assistant settings saved to the database (`/api/v1/assistant`). Website chat still uses sample replies.
- 2026-12-26: Members API (`/api/v1/member`); Team screen and assistant "Hand over to" use real members.
- 2026-12-26: Removed the "Front desk" option; "Hand over to" lists members only.
- 2026-12-26: `member`, `assistant` and `chat_message` use Postgres enums for their fixed lists; older tables stay text.
- 2026-12-26: Removed the `role` table; roles are a fixed list on `member`.
- 2026-12-26: Assistant, member and role zod schemas follow the record, create and update pattern of the other features.
- 2026-12-26: Roles moved to their own `role` table per organization; `member` points to it.
- 2026-12-26: Booking assistant "Hand over to" lists the front desk and active organization members (sample data).
- 2026-12-26: Database table `member` for organization team members. Team screen not connected yet.
- 2026-12-26: Booking assistant has its own page at /properties/[propertyId]/assistant, a sidebar link and its own `features/assistant` folder.
- 2026-12-26: Booking assistant greeting replaced with extra instructions; the chat welcome message is now fixed.
- 2026-12-26: Booking assistant has one default language (Nepali, English or Hindi) instead of a language list.
- 2026-12-26: Removed the `automation` table; automation screens are reports and stay on sample data.
- 2026-12-26: Fixed automation schema: unique rule names, shared status, sender and hand-over lists, `updatedAt`, property relations.
- 2026-12-26: Guests moved to the database: list, add, profile, VIP flag and notes. Import is still a demo button.
- 2026-12-26: Reservations moved to the database: guest, reservation and payment tables, API and screens. Search no longer lists sample bookings.
- 2026-12-26: Website chatbot UI (sample replies): settings on Booking assistant, public chat page at /chat/[propertyId], iframe embed code.
- 2026-12-26: Database tables for assistant settings and website chat. Screens not connected yet.
- 2026-12-26: Failed saves always show a message; bad dates in the URL no longer crash Prices and Calendar; booking forms default to today; date math uses date-fns.
- 2026-12-26: Property pages read route params on the server inside Suspense and pass ids as props; removed `usePropertyPath`.
- 2026-12-26: Date fields use the shadcn calendar picker; past dates are blocked from the real current day.
- 2026-12-26: Rate plan form has a Refundable switch; cancellation fields show only when it is on.
- 2026-12-26: Rate plans now have an extra price and a discount %, instead of amount or percentage change.
- 2026-12-25: Added prices by date (table, API, Prices page). Removed extra adult and child price from rate plans.
- 2026-12-25: Venue bookings moved out of the Venues page to `venues/bookings`, with the form at `venues/bookings/new`. Still sample data.
- 2026-12-25: Rate plans are now chosen in the room type form, not in the rate plan form.
- 2026-12-25: Rate plans moved to the database with API and a dialog form; sample plans removed.
- 2026-12-25: Added rate plan database tables (no API or screen yet).
- 2026-12-25: Venues can be charged per hour or per 6 hours; bookings ask for the hours.
- 2026-12-25: Long names in dropdowns now wrap instead of running under the tick.
- 2026-12-25: More venue charge options: per person, per half day, per event.
- 2026-12-25: Added a photo uploader to the venue form (sample data, not uploaded).
- 2026-12-25: Venues moved to the database: schema, photo list, API and client.
- 2026-12-25: Redesigned the whole UI in a glass style. No change to API, data or routes. Side menu regrouped, larger text, status colours defined, landing screenshots retaken as `public/landing/app-*.webp`.
- 2026-12-25: Added rooms API and page, floor schema, API and page, room type cards.
