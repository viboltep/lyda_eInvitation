PROJECT: Khmer Wedding E-Invitation Platform

1. PROJECT OVERVIEW

Build a complete, production-ready web application for creating, managing, and sharing digital wedding invitations, with a special focus on Cambodian Khmer weddings.

The platform must include two interconnected applications:

	1.	Public Wedding Invitation Website — a beautiful, personalized invitation page for each wedding, accessible through a unique URL or QR code.
	2.	Admin Back Office — a secure dashboard where the wedding owner or administrator can configure wedding details, manage guests, personalize invitations, track RSVPs, and monitor guest attendance.

The public invitation website and admin back office must use the same backend and database. Changes made in the back office should automatically update the corresponding public invitation.

The system must support Khmer and English, with an architecture that allows additional languages in the future.

The final product should feel premium, romantic, culturally authentic, easy to use, and optimized for smartphones.

2. PRIMARY OBJECTIVES

	•	Create beautiful digital wedding invitations inspired by Khmer culture.
	•	Support traditional Cambodian wedding information and ceremonies.
	•	Generate personalized invitations containing each guest’s name.
	•	Allow guests to confirm attendance through an RSVP form.
	•	Provide a secure guest-management dashboard.
	•	Support Khmer and English text throughout the application.
	•	Include background music, animated decorations, transitions, and elegant visual effects.
	•	Generate shareable invitation links and QR codes.
	•	Allow administrators to monitor RSVP responses and manage guest lists.
	•	Work reliably on mobile phones, tablets, desktops, and common mobile browsers.
	•	Provide fast loading, accessibility, security, and maintainable code.

3. RECOMMENDED TECHNOLOGY STACK

Use a modern TypeScript-based full-stack architecture.

Frontend:

	•	Next.js with App Router.
	•	React and TypeScript.
	•	Tailwind CSS.
	•	shadcn/ui for back-office components.
	•	Framer Motion or Motion for animations.
	•	next-intl for multilingual routing and translation management.
	•	Lucide icons.
	•	React Hook Form and Zod for form validation.
	•	QR code generation library such as qrcode.
	•	Recharts for dashboard analytics.

Backend:

	•	Next.js server-side API routes or Server Actions.
	•	PostgreSQL as the primary database.
	•	Prisma ORM for database models and migrations.
	•	Secure authentication with Auth.js or an equivalent maintained authentication solution.
	•	Role-based authorization for administrator and staff accounts.
	•	Object storage for uploaded wedding photos, backgrounds, and music assets.
	•	Email integration for optional notifications.

Deployment:

	•	Vercel or an equivalent Node.js hosting provider.
	•	Managed PostgreSQL database.
	•	Cloud object storage for media.
	•	Environment variables for all secrets and configuration.

Use stable, mutually compatible package versions. Document the installation, environment setup, database migrations, and deployment process.

4. APPLICATION ARCHITECTURE

Create the following major modules:

A. Public invitation application

	•	Wedding landing page.
	•	Personalized guest invitation.
	•	Wedding information.
	•	Ceremony schedule.
	•	Venue information and maps.
	•	Photo gallery.
	•	Background music controls.
	•	RSVP submission.
	•	Calendar event links.
	•	Social sharing.
	•	QR code access.

B. Admin back office

	•	Dashboard.
	•	Wedding profile settings.
	•	Guest management.
	•	Guest import and export.
	•	Invitation template management.
	•	Theme customization.
	•	RSVP management.
	•	Attendance tracking.
	•	Music and media management.
	•	Analytics and reports.
	•	User and staff permissions.
	•	Language and translation settings.

C. Shared backend

	•	Authentication and authorization.
	•	Wedding configuration API.
	•	Guest database.
	•	Invitation token resolution.
	•	RSVP processing.
	•	File upload management.
	•	Audit logs.
	•	Analytics aggregation.
	•	Data validation and error handling.

All wedding information must come from the database. Do not hardcode guest names, wedding dates, venue details, or other wedding-specific content in the frontend.

5. MULTILINGUAL SUPPORT: KHMER AND ENGLISH

Implement complete Khmer and English language support across the public website and back office.

Supported locales:

	•	Khmer: km
	•	English: en

Requirements:

	•	Provide a visible language switcher.
	•	Remember the visitor’s preferred language where appropriate.
	•	Support URLs such as /km/w/[slug] and /en/w/[slug].
	•	Allow administrators to configure the default language for each wedding.
	•	Support Khmer Unicode correctly in forms, database fields, exports, and PDFs.
	•	Use a Khmer-compatible font such as Noto Sans Khmer.
	•	Use an elegant Latin font such as Playfair Display or Cormorant Garamond for English headings.
	•	Use Noto Sans or a compatible font for English body text.
	•	Ensure correct line height, wrapping, spacing, and alignment for Khmer script.
	•	Translate buttons, labels, validation messages, navigation, email templates, and system notifications.
	•	Allow wedding content to be entered separately in Khmer and English.
	•	Provide graceful fallback translations when content has not been translated.

Example Khmer invitation text:

សិរីសួស្តីមង្គលការ

សូមគោរពអញ្ជើញ

លោក លោកស្រី អ្នកនាងកញ្ញា និងភ្ញៀវកិត្តិយស

ចូលរួមជាអធិបតី និងជាសាក្សីក្នុងពិធីមង្គលការរបស់យើងខ្ញុំ។

សូមអរគុណចំពោះវត្តមានដ៏មានតម្លៃរបស់លោកអ្នក។

Example English invitation text:

With joyful hearts, we cordially invite you to celebrate our wedding.

Your presence and blessings would make our special day even more meaningful.

All example text must be editable through the admin dashboard.

6. PUBLIC WEDDING INVITATION EXPERIENCE

Design an elegant, mobile-first, full-page digital invitation.

6.1 Opening screen

Create a cinematic opening experience containing:

	•	Full-screen wedding cover image or video.
	•	Couple’s names.
	•	Wedding date.
	•	Elegant gold ornaments and subtle floral decorations.
	•	Animated Khmer-inspired decorative elements.
	•	A button labeled “Open Invitation” with localized text.
	•	Optional invitation envelope opening animation.
	•	Optional sound toggle.

The opening experience should feel luxurious and load quickly.

After the guest taps “Open Invitation,” reveal the main invitation using a smooth transition.

Do not force visitors to wait through a long animation.

6.2 Wedding hero section

Display:

	•	Couple’s names in a prominent elegant layout.
	•	Khmer and/or English names.
	•	A short romantic message.
	•	Wedding date and time.
	•	A hero photograph or custom background.
	•	Animated flower petals or subtle floating decorative elements.
	•	A button to scroll to wedding details.

Allow administrators to customize the layout, typography, background, and text.

6.3 Personalized guest greeting

Each guest must be able to receive a personalized invitation.

Example:

សូមគោរពអញ្ជើញ លោក វិបុល ទេព

Dear Vibol Tep,

You are cordially invited to celebrate our wedding.

Requirements:

	•	Generate a unique invitation URL or token for each guest.
	•	Resolve the guest’s name securely from the backend.
	•	Support Khmer names, English names, family names, and group invitations.
	•	Allow the administrator to customize the greeting format.
	•	Provide a generic invitation link if the invitation is intentionally public.
	•	Allow the administrator to revoke or regenerate invitation tokens.
	•	Do not expose guest lists or sensitive guest information in public URLs.

Example URL:

https://example.com/km/i/UNIQUE_INVITATION_TOKEN

The token must be generated securely and must not be based on a sequential guest ID.

6.4 Couple introduction

Include:

	•	Couple photographs.
	•	Bride’s name.
	•	Groom’s name.
	•	Short personal messages or love story.
	•	Optional relationship timeline.
	•	Elegant photo transitions.

Make each section optional and configurable.

6.5 Wedding date countdown

Create a live countdown displaying:

	•	Days.
	•	Hours.
	•	Minutes.
	•	Seconds.

The countdown must use the configured wedding date and Cambodia’s local time zone, Asia/Phnom_Penh.

When the wedding date has passed, replace the countdown with a customizable thank-you message or wedding-day announcement.

6.6 Wedding ceremony schedule

Allow multiple ceremonies or events.

Each event must support:

	•	Event title in Khmer and English.
	•	Date.
	•	Start and end time.
	•	Venue name.
	•	Address.
	•	Description.
	•	Optional dress code.
	•	Optional icon or photograph.

Example events:

	•	ពិធីសូត្រមន្ត — Traditional blessing ceremony.
	•	ពិធីជប់លៀង — Wedding reception.
	•	ពិធីកាត់នំ — Cake-cutting ceremony.

Administrators must be able to add, edit, delete, and reorder events.

Do not assume every Cambodian wedding follows the same ceremony schedule.

6.7 Venue and navigation

Display:

	•	Venue name.
	•	Full address.
	•	Google Maps link.
	•	Optional embedded map.
	•	Navigation button.
	•	Parking information.
	•	Contact person and phone number.

Allow multiple venues for different ceremonies.

6.8 Photo gallery

Include:

	•	Couple photographs.
	•	Engagement photographs.
	•	Pre-wedding photography.
	•	Optional family photographs.
	•	Responsive grid layout.
	•	Lightbox viewer.
	•	Swipe navigation on mobile.
	•	Smooth image transitions.
	•	Lazy loading and optimized image sizes.

Allow administrators to upload, reorder, replace, and remove photographs.

6.9 Background music

Implement optional wedding background music.

Features:

	•	Upload or select an authorized audio file.
	•	Play/pause button.
	•	Volume control.
	•	Mute/unmute button.
	•	Display the current music title if configured.
	•	Optional loop playback.
	•	Optional music enabled by default where browser policies permit.
	•	Save the guest’s music preference for the current session when appropriate.
	•	Gracefully handle unsupported formats and loading errors.

IMPORTANT:
Browsers frequently block automatic audio playback. Start music only after an appropriate user interaction, such as tapping “Open Invitation.” Never repeatedly force music playback after a guest mutes it.

Use properly licensed or user-owned music.

6.10 Animation and visual effects

Use tasteful, performance-conscious animations:

	•	Smooth section transitions.
	•	Fade-in and slide-in effects.
	•	Gentle parallax on selected images.
	•	Animated floral decorations.
	•	Floating petals or sparkles.
	•	Envelope opening animation.
	•	Countdown transitions.
	•	Button hover effects.
	•	Gallery image transitions.
	•	Optional page-loading transition.

Requirements:

	•	Follow prefers-reduced-motion settings.
	•	Avoid excessive animation.
	•	Prevent layout shifts.
	•	Avoid unnecessary CPU and battery usage on mobile devices.
	•	Do not block interaction while animations run.
	•	Allow decorative effects to be disabled from the admin dashboard.

6.11 RSVP attendance form

Provide a simple form in Khmer and English.

Fields:

	•	Guest name, prefilled when using a personalized invitation.
	•	Attendance status: Attending, Not Attending, or Undecided.
	•	Number of attendees, subject to the invitation’s permitted guest count.
	•	Optional accompanying guest names.
	•	Optional meal preferences.
	•	Optional message to the couple.

Requirements:

	•	Validate all fields on the server.
	•	Apply invitation-specific attendance limits.
	•	Prevent unauthorized guest-count increases.
	•	Associate responses with the correct invitation.
	•	Support updating a response using a secure invitation token.
	•	Display a localized success confirmation.
	•	Prevent duplicate RSVP records from repeated submissions.
	•	Record submission timestamps.
	•	Allow administrators to view the response history.
	•	Do not publicly display guest responses.

6.12 Additional public features

Include:

	•	Add-to-calendar links for Google Calendar and downloadable ICS files.
	•	Copy invitation link.
	•	Share via Telegram, Facebook, or other supported sharing mechanisms.
	•	Download or display invitation QR code.
	•	Optional wedding-day contact details.
	•	Optional dress code section.
	•	Optional gift or congratulatory message information.
	•	Optional guestbook message form.
	•	Optional custom closing message.

Every feature must be independently configurable.

7. ADMIN BACK OFFICE

Create a professional, responsive admin dashboard with a clean sidebar navigation and mobile-friendly controls.

7.1 Authentication

Implement:

	•	Secure administrator login.
	•	Logout.
	•	Password reset.
	•	Session management.
	•	Role-based access control.
	•	Optional multi-factor authentication.
	•	Rate limiting for authentication attempts.

Roles:

	•	Super Admin: manages the entire platform.
	•	Wedding Owner: manages assigned wedding projects.
	•	Wedding Manager: manages wedding settings and guests.
	•	Check-in Staff: accesses permitted guest lists and attendance tools.

Every protected operation must verify authorization on the server, not only in the UI.

7.2 Dashboard overview

Display summary cards for:

	•	Total invited guests.
	•	Total invitations issued.
	•	Attending guests.
	•	Declined invitations.
	•	Pending or undecided RSVPs.
	•	Expected attendance.
	•	Checked-in guests.
	•	RSVP response rate.

Include charts for RSVP status and responses over time.

Allow filtering by wedding, guest group, invitation status, and date when applicable.

Clearly distinguish individual invitees, invitation households, and total expected attendees to avoid misleading totals.

7.3 Wedding profile management

Allow the administrator to configure:

	•	Wedding title.
	•	Bride’s Khmer and English names.
	•	Groom’s Khmer and English names.
	•	Wedding date and time.
	•	Time zone.
	•	Couple photographs.
	•	Invitation slug.
	•	Introductory message.
	•	Wedding theme.
	•	Default locale.
	•	Enabled languages.
	•	RSVP deadline.
	•	Contact information.
	•	Publication status.
	•	Privacy settings.

Provide save, preview, publish, unpublish, and draft controls.

7.4 Guest management

This is a core feature and must be fully implemented.

Create a searchable guest-management table with:

	•	Guest ID.
	•	Khmer name.
	•	English name.
	•	Family or household name.
	•	Phone number, if needed.
	•	Email address, if needed.
	•	Guest group.
	•	Invitation type.
	•	Maximum permitted attendees.
	•	Invitation status.
	•	Invitation link.
	•	RSVP status.
	•	Expected attendee count.
	•	Actual check-in count.
	•	Created date.

Required actions:

	•	Add a guest.
	•	Edit guest details.
	•	Delete or archive a guest.
	•	View guest profile.
	•	Search by name or phone.
	•	Filter by guest group and RSVP status.
	•	Sort columns.
	•	Paginate large guest lists.
	•	Select multiple guests.
	•	Bulk-delete with confirmation.
	•	Bulk-assign guest groups.
	•	Bulk-generate invitation links.
	•	Bulk-send invitations through supported integrations.
	•	Copy an individual invitation link.
	•	Copy multiple invitation links.
	•	Download or display an individual QR code.
	•	Export filtered guests to CSV or Excel.
	•	Print a guest list.
	•	View RSVP history.
	•	Revoke or regenerate invitation tokens.

The guest table must support Khmer Unicode search and sorting as well as English names.

7.5 Guest creation form

Build a dedicated form with:

	•	Khmer full name.
	•	English full name.
	•	Family or household name.
	•	Phone number.
	•	Email.
	•	Guest group.
	•	Invitation category.
	•	Maximum permitted attendees.
	•	Preferred language.
	•	Optional personal greeting.
	•	Optional notes visible only to authorized staff.
	•	Invitation expiration or RSVP deadline where appropriate.

Support individual guests and household invitations.

For a household invitation, allow multiple members to be associated with the same invitation and define the maximum permitted attendance.

Generate a secure, unique invitation token after the guest record is created.

Allow administrators to preview the guest’s invitation before sending it.

7.6 Bulk guest import

Support CSV and Excel import.

Requirements:

	•	Provide a downloadable import template.
	•	Map spreadsheet columns to guest fields.
	•	Preview imported rows.
	•	Validate required fields.
	•	Detect duplicate records.
	•	Support Khmer UTF-8 text.
	•	Show row-level errors.
	•	Allow correction before committing.
	•	Support configurable duplicate-handling rules.
	•	Display import results and rejected rows.
	•	Never silently discard invalid guest data.

7.7 Invitation distribution

Provide a distribution center with:

	•	Personalized invitation link generation.
	•	QR code generation.
	•	Copy-link actions.
	•	CSV export of invitation URLs.
	•	Optional email delivery.
	•	Optional Telegram sharing or supported bot integration.
	•	Optional SMS delivery through a configured provider.
	•	Delivery status where available.
	•	Retry failed deliveries.
	•	Delivery logs.

Do not claim an invitation has been delivered unless the configured provider confirms the result.

External messaging integrations must be optional and configured using secure server-side credentials.

7.8 RSVP management

Create a separate RSVP management page.

Include:

	•	Guest name.
	•	Invitation identifier.
	•	RSVP status.
	•	Number attending.
	•	Guest-group information.
	•	Submission date.
	•	Meal preferences, if enabled.
	•	Guest message, if enabled.

Provide filters for attending, not attending, undecided, and no response.

Allow authorized administrators to record a response on behalf of a guest, with an audit entry.

7.9 Wedding check-in

Build a wedding-day attendance management module.

Features:

	•	Search guests by name.
	•	Scan invitation QR codes using a supported camera API.
	•	Display the guest or household invitation.
	•	Show permitted attendee count.
	•	Record the actual number arriving.
	•	Mark guests as checked in.
	•	Prevent accidental duplicate check-ins.
	•	Allow authorized staff to undo an incorrect check-in.
	•	Display a timestamp and staff member.
	•	Show a real-time attendance summary when connected.

Handle camera permissions gracefully and provide manual search as a fallback.

If offline check-in is supported, define conflict resolution and synchronization behavior explicitly.

7.10 Invitation theme editor

Allow administrators to select and customize invitation templates.

Initial templates:

	1.	Traditional Khmer Gold.
	2.	White and Champagne Luxury.
	3.	Floral Romantic.
	4.	Emerald and Gold Khmer.
	5.	Minimal Modern.
	6.	Traditional Red and Gold.

Customization options:

	•	Primary and secondary colors.
	•	Background images.
	•	Decorative ornaments.
	•	Font selections.
	•	Couple photo.
	•	Hero layout.
	•	Section visibility.
	•	Animation settings.
	•	Music selection.
	•	Button styles.
	•	Language-specific typography.

Build a live preview and save theme settings as structured configuration.

Keep the theme system extensible so new templates can be added without rewriting the application.

7.11 Wedding content editor

Provide forms or structured editors for:

	•	Invitation wording.
	•	Couple biography.
	•	Wedding schedule.
	•	Venue details.
	•	Gallery captions.
	•	Thank-you message.
	•	RSVP instructions.
	•	Contact information.
	•	Footer text.

Each content item should support Khmer and English versions.

Validate content and preview it before publishing.

7.12 Settings and audit logs

Include:

	•	Account profile.
	•	Staff accounts and roles.
	•	Wedding-specific settings.
	•	Locale settings.
	•	Invitation privacy.
	•	Media management.
	•	Data export.
	•	Audit log.
	•	Data retention settings.
	•	Optional notifications.
	•	Optional platform-level billing if this becomes a multi-tenant SaaS product.

Audit significant actions such as guest deletion, token regeneration, permission changes, and RSVP edits.

8. DATABASE DESIGN

Design a normalized relational PostgreSQL database.

Required entities:

User

	•	id
	•	name
	•	email
	•	passwordHash or external authentication identifier
	•	role
	•	createdAt
	•	updatedAt

Wedding

	•	id
	•	ownerId
	•	slug
	•	title
	•	brideNameKm
	•	brideNameEn
	•	groomNameKm
	•	groomNameEn
	•	weddingDate
	•	timeZone
	•	defaultLocale
	•	enabledLocales
	•	themeConfig
	•	musicConfig
	•	settings
	•	publicationStatus
	•	createdAt
	•	updatedAt

WeddingMembership

	•	id
	•	weddingId
	•	userId
	•	role
	•	createdAt

Guest

	•	id
	•	weddingId
	•	householdId, nullable
	•	nameKm
	•	nameEn
	•	familyName
	•	phone
	•	email
	•	guestGroupId
	•	preferredLocale
	•	maxAttendees
	•	notes
	•	createdAt
	•	updatedAt
	•	archivedAt, nullable

GuestHousehold

	•	id
	•	weddingId
	•	householdName
	•	maxAttendees
	•	createdAt
	•	updatedAt

GuestGroup

	•	id
	•	weddingId
	•	name
	•	description
	•	createdAt

Invitation

	•	id
	•	weddingId
	•	guestId or householdId
	•	tokenHash
	•	status
	•	issuedAt
	•	expiresAt, nullable
	•	revokedAt, nullable
	•	createdAt

Store a hash of the invitation token where practical. Do not expose internal database identifiers as invitation secrets.

RSVP

	•	id
	•	weddingId
	•	invitationId
	•	attendanceStatus
	•	attendeeCount
	•	mealPreference
	•	message
	•	submittedAt
	•	updatedAt

Define uniqueness and idempotency rules so repeated submissions update the correct response instead of creating unintended duplicates.

WeddingEvent

	•	id
	•	weddingId
	•	titleKm
	•	titleEn
	•	descriptionKm
	•	descriptionEn
	•	startAt
	•	endAt
	•	venueId
	•	sortOrder

Venue

	•	id
	•	weddingId
	•	nameKm
	•	nameEn
	•	addressKm
	•	addressEn
	•	mapUrl
	•	latitude, nullable
	•	longitude, nullable
	•	contactPhone

MediaAsset

	•	id
	•	weddingId
	•	assetType
	•	storageKey
	•	altTextKm
	•	altTextEn
	•	sortOrder
	•	createdAt

InvitationTheme

	•	id
	•	weddingId
	•	templateKey
	•	configuration
	•	updatedAt

CheckIn

	•	id
	•	weddingId
	•	invitationId
	•	attendeeCount
	•	checkedInAt
	•	checkedInBy
	•	status

AuditLog

	•	id
	•	weddingId
	•	actorId
	•	action
	•	entityType
	•	entityId
	•	metadata
	•	createdAt

MessageDelivery

	•	id
	•	weddingId
	•	invitationId
	•	channel
	•	status
	•	providerMessageId
	•	errorMessage
	•	sentAt

Implement appropriate foreign keys, indexes, unique constraints, timestamps, and transaction boundaries.

Use database migrations and seed scripts. Adjust the schema as needed to support individual guests and household invitations correctly.

9. API DESIGN

Implement authenticated and validated API endpoints or equivalent server actions.

Example endpoints:

Authentication:

	•	POST /api/auth/login
	•	POST /api/auth/logout

Weddings:

	•	GET /api/weddings
	•	POST /api/weddings
	•	GET /api/weddings/:weddingId
	•	PATCH /api/weddings/:weddingId
	•	POST /api/weddings/:weddingId/publish

Guests:

	•	GET /api/weddings/:weddingId/guests
	•	POST /api/weddings/:weddingId/guests
	•	GET /api/weddings/:weddingId/guests/:guestId
	•	PATCH /api/weddings/:weddingId/guests/:guestId
	•	DELETE /api/weddings/:weddingId/guests/:guestId
	•	POST /api/weddings/:weddingId/guests/import
	•	GET /api/weddings/:weddingId/guests/export

Invitations:

	•	POST /api/weddings/:weddingId/invitations
	•	POST /api/weddings/:weddingId/invitations/bulk
	•	POST /api/invitations/:invitationId/revoke

Public invitation:

	•	GET /api/public/invitations/:token
	•	GET /api/public/weddings/:slug
	•	POST /api/public/invitations/:token/rsvp

RSVP:

	•	GET /api/weddings/:weddingId/rsvps
	•	PATCH /api/weddings/:weddingId/rsvps/:rsvpId

Check-in:

	•	GET /api/weddings/:weddingId/check-ins
	•	POST /api/weddings/:weddingId/check-ins
	•	PATCH /api/weddings/:weddingId/check-ins/:checkInId

Media:

	•	POST /api/weddings/:weddingId/media/upload
	•	DELETE /api/weddings/:weddingId/media/:mediaId

Use pagination, filtering, validation, consistent error responses, and rate limits where appropriate.

These endpoints are examples; organize the actual routes according to the chosen architecture. Never allow the client to choose another wedding’s ID and thereby bypass authorization.

10. URL AND ROUTING STRUCTURE

Public pages:

	•	/km/w/[slug]
	•	/en/w/[slug]
	•	/km/i/[token]
	•	/en/i/[token]

Admin pages:

	•	/admin/login
	•	/admin/dashboard
	•	/admin/weddings
	•	/admin/weddings/[weddingId]/settings
	•	/admin/weddings/[weddingId]/guests
	•	/admin/weddings/[weddingId]/guests/import
	•	/admin/weddings/[weddingId]/invitations
	•	/admin/weddings/[weddingId]/rsvps
	•	/admin/weddings/[weddingId]/check-in
	•	/admin/weddings/[weddingId]/events
	•	/admin/weddings/[weddingId]/venues
	•	/admin/weddings/[weddingId]/gallery
	•	/admin/weddings/[weddingId]/theme
	•	/admin/weddings/[weddingId]/music
	•	/admin/weddings/[weddingId]/reports
	•	/admin/settings

Add proper access control and locale handling to every relevant route.

11. UI/UX DESIGN SYSTEM

Public invitation design:

	•	Premium editorial layout.
	•	Ivory, champagne, gold, white, and carefully selected floral accents.
	•	Optional traditional Khmer motifs and architectural ornamentation.
	•	Elegant serif headings for English.
	•	Legible Khmer typography.
	•	Full-width hero imagery.
	•	Smooth scroll navigation.
	•	Comfortable mobile spacing.
	•	Minimal and unobtrusive controls.
	•	Clear RSVP call to action.

Back-office design:

	•	Professional dashboard layout.
	•	Neutral backgrounds.
	•	Readable typography.
	•	Consistent form components.
	•	Responsive tables.
	•	Mobile-friendly menus.
	•	Clear loading, empty, success, and error states.
	•	Confirmation dialogs for destructive actions.
	•	Keyboard accessibility.
	•	Helpful validation messages.

Create reusable design tokens for colors, typography, spacing, border radius, shadows, and animations.

Do not create a generic wedding landing page only. Build a functioning product with persistent data and working administrative operations.

12. SECURITY AND PRIVACY

Implement:

	•	Secure authentication.
	•	Server-side role-based authorization.
	•	Wedding-level data isolation.
	•	Password hashing through a maintained authentication library where passwords are used.
	•	CSRF protection where applicable.
	•	XSS prevention.
	•	SQL injection protection through safe ORM queries.
	•	Input validation.
	•	File type and file size validation.
	•	Secure upload handling.
	•	Rate limiting.
	•	Invitation-token expiration and revocation.
	•	Secure session cookies.
	•	Environment-based secret management.
	•	Audit logs.
	•	Database backups and recovery guidance.

Public invitation pages may show the invited person’s name but must not expose phone numbers, email addresses, private notes, or other guests’ records.

Do not expose internal guest IDs, private RSVP data, or admin APIs publicly.

Add anti-spam protection for RSVP and guestbook forms.

13. PERFORMANCE AND ACCESSIBILITY

Requirements:

	•	Responsive design from small mobile screens to desktop.
	•	Optimized images using Next.js image handling or equivalent.
	•	Lazy loading for gallery images.
	•	Code splitting.
	•	Efficient database queries.
	•	Pagination for guest lists.
	•	Caching for public wedding content where safe.
	•	Invalidate public caches when wedding content is updated.
	•	Avoid caching private guest-specific responses in shared caches.
	•	WCAG-conscious color contrast and keyboard navigation.
	•	Descriptive image alt text in Khmer and English.
	•	Reduced-motion support.
	•	Graceful fallback if music, animation, maps, or third-party services fail.
	•	Good Core Web Vitals.

Target a high Lighthouse score without sacrificing the invitation’s visual quality.

14. TESTING REQUIREMENTS

Implement automated tests for:

Unit tests:

	•	RSVP validation.
	•	Invitation token generation and verification.
	•	Locale handling.
	•	Guest-count limits.
	•	Permission checks.
	•	Date and timezone formatting.

Integration tests:

	•	Create and edit wedding settings.
	•	Add and update guests.
	•	Import guest CSV.
	•	Generate invitation links.
	•	Submit and update RSVPs.
	•	Revoke invitation tokens.
	•	Record guest check-ins.
	•	Enforce wedding-level data isolation.

End-to-end tests:

	•	Administrator login.
	•	Create a wedding.
	•	Add a Khmer-named guest.
	•	Open a personalized invitation.
	•	Switch between Khmer and English.
	•	Play and pause music after user interaction.
	•	Submit an RSVP.
	•	Verify the RSVP in the dashboard.
	•	Scan or manually check in a guest.
	•	Verify access restrictions for unauthorized users.

Include tests for Unicode names, duplicate requests, expired tokens, invalid guest counts, and failed uploads.

15. PROJECT STRUCTURE

Organize the application into clear, maintainable modules.

Suggested structure:

src/
app/
[locale]/
w/[slug]/
i/[token]/
admin/
login/
dashboard/
weddings/
components/
invitation/
animations/
gallery/
music-player/
forms/
dashboard/
guests/
rsvp/
check-in/
shared/
features/
weddings/
guests/
invitations/
rsvp/
events/
venues/
media/
analytics/
authentication/
lib/
auth/
db/
i18n/
security/
validation/
storage/
qr/
server/
services/
repositories/
permissions/
messages/
en.json
km.json
styles/
types/

prisma/
schema.prisma
migrations/
seed.ts

tests/
unit/
integration/
e2e/

Adapt this structure to the selected Next.js version while preserving separation between UI, business logic, data access, and authorization.

16. IMPLEMENTATION PHASES

Phase 1 — Foundation

	•	Initialize the project.
	•	Configure TypeScript, styling, database, ORM, and migrations.
	•	Build authentication and permissions.
	•	Implement Khmer and English localization.
	•	Create the core database schema.

Phase 2 — Wedding administration

	•	Build wedding creation and settings.
	•	Implement guest management.
	•	Add guest import and export.
	•	Generate invitation tokens and QR codes.

Phase 3 — Public invitation

	•	Build the responsive invitation templates.
	•	Add personalized guest greetings.
	•	Implement event schedules and venue information.
	•	Add gallery, music, animations, and calendar links.

Phase 4 — RSVP and distribution

	•	Build RSVP forms.
	•	Implement response tracking.
	•	Add link sharing and optional messaging integrations.
	•	Connect the public invitation to the admin dashboard.

Phase 5 — Wedding operations

	•	Build check-in and attendance tracking.
	•	Add analytics and reports.
	•	Add audit logging and bulk operations.

Phase 6 — Quality and launch

	•	Write automated tests.
	•	Optimize images and page performance.
	•	Conduct security checks.
	•	Configure deployment and database backups.
	•	Prepare documentation and production environment variables.

At the end of each phase, verify that the implemented features work before proceeding.

17. REQUIRED DELIVERABLES

Deliver a complete working codebase that includes:

	1.	Public invitation website.
	2.	Secure admin back office.
	3.	Khmer and English translations.
	4.	Responsive invitation templates.
	5.	Persistent PostgreSQL database.
	6.	Database schema and migrations.
	7.	Guest management CRUD.
	8.	CSV and Excel import/export.
	9.	Secure personalized invitation links.
	10.	QR code generation.
	11.	RSVP submission and tracking.
	12.	Background music player.
	13.	Animation system.
	14.	Wedding schedule and venue management.
	15.	Photo gallery and media uploads.
	16.	Attendance check-in.
	17.	Dashboard analytics.
	18.	Authentication and authorization.
	19.	Automated tests.
	20.	Demo data with Khmer and English names.
	21.	README with installation instructions.
	22.	Environment variable example file.
	23.	Deployment instructions.
	24.	Backup and recovery instructions.

18. ACCEPTANCE CRITERIA

The application is complete only when the following workflow succeeds:

	1.	An administrator logs in.
	2.	The administrator creates a wedding project.
	3.	The administrator enters the couple’s names in Khmer and English.
	4.	The administrator configures the wedding date, ceremonies, venues, theme, music, and languages.
	5.	The administrator creates a guest using a Khmer name.
	6.	The system generates a unique invitation link and QR code.
	7.	The guest opens the invitation on a mobile phone.
	8.	The guest sees their personalized greeting in Khmer or English.
	9.	The guest opens the invitation, and optional background music starts only when permitted by browser policies.
	10.	The guest views the ceremony schedule and venue details.
	11.	The guest submits an RSVP.
	12.	The administrator sees the updated response in the dashboard.
	13.	The administrator exports the guest list and RSVP report.
	14.	Wedding staff can check in the guest on the wedding day.
	15.	Unauthorized users cannot access private guest information or another wedding’s administrative data.
	16.	Changes made in the back office appear on the corresponding public invitation after the appropriate cache update.
	17.	Khmer characters display correctly throughout the application.
	18.	The application remains usable on mobile devices with reduced-motion preferences or blocked audio playback.

19. FINAL DEVELOPMENT INSTRUCTIONS

Before implementation:

	•	Review the requirements.
	•	Define the database relationships.
	•	Design the application architecture.
	•	Identify security-sensitive workflows.
	•	Create a concise implementation plan.
	•	Document any assumptions.

Then build the application incrementally, producing real working code rather than static mockups.

Do not leave core features as placeholders, TODO comments, fake buttons, or hardcoded sample responses.

Use realistic seed data only for development and testing.

Verify every primary user flow, including guest creation, personalized invitation access, RSVP submission, dashboard updates, and check-in.

If a third-party integration requires credentials, implement the integration interface and provide clear setup instructions rather than pretending the integration is active.

Prioritize a polished Khmer wedding experience, reliable guest management, strong privacy controls, and maintainable production-quality architecture.