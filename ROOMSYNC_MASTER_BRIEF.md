# ROOMSYNC — MASTER PROJECT REQUIREMENTS

**Product:** RoomSync  
**Tagline:** See exactly what's verified.  
**Platform:** Mobile-first responsive web application  
**Initial market:** Delhi NCR, India  
**Users:** Students and working professionals  
**Core differentiator:** Evidence-based trust, transparent verification, mutual consent and privacy.

## 1. Problem and solution
Finding a room or flatmate in Delhi NCR can be risky because listings may be fake, property media may be old or copied, identities may be misrepresented, and people may discover lifestyle incompatibilities too late. RoomSync is a two-sided accommodation marketplace where users can see exactly which checks have been completed, when they were completed, their results and limitations. Never claim that a user or listing is 100% safe or genuine.

## 2. Users, account and roles
Target students and working professionals. Use Delhi NCR sample localities including Mukherjee Nagar, Laxmi Nagar, Saket, Noida Sector 62, Gurugram, Dwarka, Rohini and Janakpuri.

Each person has one account authenticated by phone OTP and can activate both roles:
- **Seeker:** looks for a room, flat or flatmate.
- **Host:** offers a room or flat.

Provide a clear Seeking / Hosting switch without requiring logout. Shared account data: name, profile photo, phone, identity/affiliation verification status, general trust history and settings. Separate seeker preferences from host listings and property data.

Phone OTP alone does not prove one person has only one account. Use sensible rate limits and duplicate-account risk signals. Consider identity-provider-based uniqueness only later, with consent and legal review. A user must never apply to their own listing.

## 3. Seeker features
- Monthly budget, preferred locations, move-in date, room/property type, furnishing and minimum stay.
- Lifestyle questions: sleep schedule, cleanliness, smoking, drinking, pets, guests, food, noise and work-from-home habits.
- Search with filters, list and map views; show approximate locations only.
- Explain compatibility scores in plain language; never present them as scientific certainty.
- Save/favourite listings and save searches.
- Apply with a short note; view status, withdraw, confirm/decline after host acceptance, report and block.

## 4. Host features and property fields
Hosts can create, edit, pause and close listings; upload photos and a walkthrough video; manage availability; review applicants and trust details; accept or reject; report or block.

Require host relationship: owner, property manager/authorised representative, or existing tenant seeking a flatmate. Listing fields should include locality/approximate map location, property type/BHK, entire flat/private room/shared room, total rent and rent per person, deposit, maintenance, utilities, brokerage (if any), furnishing, available bedrooms/beds, current occupants, bathroom sharing, amenities, rules, smoking/pet policies, minimum stay, availability date and listing expiry. Clearly distinguish total rent from per-person rent.

## 5. Matching state machine — must be enforced server-side
1. Seeker applies.
2. Host accepts or rejects.
3. If accepted, seeker separately confirms or declines.
4. Only after both accept does a match exist and private chat unlock.

Statuses: pending host review; host accepted / awaiting seeker confirmation; rejected; seeker withdrawn; expired; confirmed match; cancelled after matching. Applications expire after 7 days. Proposed seeker-confirmation window after host acceptance: 48 hours, with reminders. A timed-out confirmation expires. Exact address and phone remain hidden before mutual confirmation. Even after matching, host should deliberately share the exact address. Phone sharing is voluntary. A match is not a rental contract or payment commitment.

Either user may withdraw, cancel, block or report. Blocking must prevent further messaging. Closed listings cannot receive new applications. Prevent duplicate active applications. Only the authorised host may decide on an application. Expired or withdrawn applications cannot create matches.

## 6. Trust cards and verification
Every profile and listing has an itemised Trust Card. Each check shows state, date, method, result, evidence summary and limitations; never show private documents to other users.

Suggested profile checks: phone verified; identity check; college/company affiliation check; live-person check if provider-supported; human moderator review. Suggested property checks: fresh walkthrough video; duplicate/reuse media screening; ownership/permission evidence review; human moderation.

Fresh video challenge: generate a random one-time code/phrase; ask host to show/say it during a fresh recording; record challenge creation and submission time; submit media for review. This indicates recency only; it does not prove ownership, location or truthfulness.

Computer checks may flag duplicate images/videos, reused RoomSync media, metadata anomalies and suspicious characteristics. Automated flags must not automatically ban users. Human review is required before adverse moderation; provide appeals and correction/retry paths.

Individual check states: Not started, Pending, Passed, Needs update, Flagged, Rejected, Expired. Trust levels: Basic, Standard, Strong, based on explicitly documented completed checks, never popularity or payment. Explain that no check is perfect; ID checks do not guarantee behaviour; a fresh video does not prove ownership; duplicate detection misses some copies; human moderation can err.

## 7. Chat and safety
Private 1:1 chat only for confirmed matches. Include timestamps, block/report, optional phone-number sharing after an explicit tap, and a clear warning before sharing. Educational scam warnings for advance-money pressure, unusual payment links, pressure tactics or requests for sensitive information. Warnings should not automatically accuse users.

Safety Centre should include property-visit safety guidance, common scam signals and reporting instructions.

## 8. Admin and moderation
Separate admin panel with metrics: users, role profiles, active listings, applications, matches, pending verification reviews, open reports and appeals. Staff can review listings, documents, fresh videos, flagged profiles, duplicate media side-by-side, user reports and appeals. Actions: approve, request changes/evidence, reject, restrict or suspend. Every decision needs a written reason, moderator identity, date/time, evidence reference and appeal status.

Use separate moderator/admin permissions, secure admin login with MFA, least-privilege document access and audit records of sensitive document views and all moderation actions. No silent unexplained suspensions.

## 9. Privacy, security and legal principles
Collect only necessary information. Keep identity and authorisation documents in private object storage, accessible only to authorised reviewers and the relevant verification service. No public URLs; use short-lived signed URLs where suitable. Define retention periods and deletion rules, including lawful exceptions. Provide profile/data viewing, export, correction, consent management and account deletion request flows. Validate file types and sizes, malware-scan uploads, store privately, rate-limit sensitive endpoints, enforce server-side authorization, protect secrets and use secure transport.

Follow applicable Indian data-protection requirements, including the DPDP Act and applicable rules. Use clear consent, purpose limitation, minimisation, security and transparent retention. Do not make face recognition built from scratch a requirement for basic marketplace use. Demo ID checks must be prominently labelled **“Demo verification — not a real identity check”** and must not collect real ID documents unnecessarily.

## 10. Future seeker-to-seeker workflow
Plan for Seeker A + Seeker B to mutually connect and then search for a property together. This is future scope and must not delay the first MVP.

## 11. Notifications
Start with in-app notifications for new applications, decisions, pending confirmation, expiry reminders, matches, new messages, verification outcomes, report/appeal updates and listing expiry. Email/SMS/push can come later.

## 12. Required screens
1. Home: “See exactly what's verified”, three steps and trust explainer.
2. Phone + OTP login.
3. Onboarding: name, photo, status, role selection and lifestyle questions.
4. Seeker dashboard: recommendations, applications, favourites and chats.
5. Host dashboard: listings, applicants and missing-verification checklist.
6. Search: filters, list and map.
7. Listing details: media, approximate map, property details, host profile, Trust Card, Apply and Report.
8. Create listing: steps, document submission and fresh-video challenge.
9. Application review/confirmation and “It's a match!” screen.
10. Match-only chat.
11. Profile with “See what others see”.
12. Verification Centre: checks, requirements, reasons, retry and appeal.
13. Settings/privacy: consent, export, deletion and account settings.
14. Admin dashboard, reviews, reports, appeals and audit logs.
15. Safety Centre and verification limitations.
16. Terms of Use and Privacy Policy.

Design: calm, friendly, trustworthy; deep teal, warm off-white, restrained amber. Green/amber/red reserved for verification status. Mobile-first, accessible, big buttons, readable typography, light/dark mode, English-first with Hindi-ready architecture. Avoid excessive animation.

## 13. Preferred technology
- Frontend: Next.js + React + TypeScript + Tailwind CSS.
- Backend: Python + FastAPI.
- Database: PostgreSQL + PostGIS.
- Auth: Firebase Phone Authentication (or a clearly justified alternative).
- Storage: private S3-compatible object storage.
- Maps: Mapbox or Google Maps.
- Media checks: Python + OpenCV / perceptual hashing.
- Chat: WebSockets.
- Tests: Pytest, Postman and Playwright.
- Version control: Git + GitHub.

Use a modular monolith, not microservices, for the initial product. Explain any material technology change before implementing it.

## 14. Not in the first version
Payments, rental agreements, face recognition built from scratch, deepfake detection, advanced AI recommendations, native mobile apps, heatmaps and advanced seeker-to-seeker matching. Keep future expansion possible without implementing these now.

## 15. Database entities to plan
users, user_profiles, user_roles, verifications, properties, property_media, roommate_preferences, applications, matches, conversations, messages, saved_listings, saved_searches, blocks, reports, appeals, moderation_cases, trust_events, audit_logs, consent_records, notifications and data_requests. Provide ERD, constraints and migrations. Avoid storing unnecessary sensitive data.

## 16. Development stages
1. Foundation: repository, frontend/backend setup, database, authentication, role model.
2. Profiles: onboarding, shared profile, preferences, visibility.
3. Listings: create/edit/pause/close, private media upload, listing details.
4. Discovery: filters, locality search, approximate map, explainable matching, favourites/searches.
5. Applications: state machine, mutual confirmation, expiry and backend permissions.
6. Communication: match-only chat, voluntary phone sharing, block/report and warnings.
7. Trust: Trust Cards, demo ID provider, institution verification placeholder, fresh-video challenge, duplicate-media flags, retry/appeal.
8. Admin: moderation, document/media review, permissions, reports, appeals and audit logs.
9. Hardening: security tests, responsive tests, deployment and documentation.

## 17. Critical acceptance tests
Use at least three accounts: Host A, Seeker B and unrelated User C. Test: self-application blocked; B can apply to A; C cannot view private applications; host acceptance alone does not unlock chat; seeker confirmation unlocks chat; 7-day expiry; 48-hour confirmation expiry; closed listings reject applications; withdrawn applications cannot match; block prevents messages; unrelated users cannot access ID documents; exact address stays hidden until deliberately shared; suspicious duplicate media is queued for human review; appeals work; admin actions have written reasons and audit entries.

## 18. How to work with the project owner
The owner is learning software development and wants beginner-friendly explanations. Build only in small, reviewable stages. Explain commands before asking the owner to run them. Never claim a feature works unless it has been run and tested. Mark demo/simulated features honestly. Add tests for meaningful behaviour. Keep code readable, documented and committed in small Git changes. Do not ask the owner to paste secrets into chat or source control.

**Important project gate:** Do not start implementation yet. First inspect this brief and produce a detailed plan covering architecture, routes/screens, database schema/ERD, API contracts, auth/media/security approach, test plan, milestones and risks. Identify unresolved decisions. Do not create application code, install dependencies or scaffold the app until the owner explicitly approves the plan.
