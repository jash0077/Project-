# Product requirements — Courier & Parcel Operations Platform

## Product goal
Build a practical, demonstration-ready web application for a small courier service. It manages parcel bookings from entry through dispatch and delivery, supports role-based access, and provides searchable tracking and operational dashboards. The system will be newly developed for IGNOU MCA_NEW MCSP-232.

## Users and permissions
- **Customer:** create an account, submit a parcel booking, view own bookings, and track parcels using a tracking reference. Customer views must not disclose private data belonging to other customers.
- **Courier staff:** search operational parcels, inspect relevant booking details, and record valid status events and delivery exceptions.
- **Administrator:** review operational records and manage users, parcel records, and permitted service settings.
- Role authorization is enforced by the backend; hiding UI controls is not authorization.

## MVP workflows
1. Register, log in, and log out with real authentication.
2. Customer creates a booking; the system issues a unique tracking reference.
3. Authorized staff find a parcel and record progress or a delivery exception.
4. Customer or permitted visitor looks up the tracking reference and sees approved status history.
5. Staff and administrators search and filter parcels by reference, status, and date.
6. Customer, staff, and administrator dashboards show the data allowed for their role.
7. Forms validate required fields; operations report clear success or failure.

## Core data
User account, parcel booking, parcel status event, and any minimal lookup values needed to support status and service types. Status history records the actor and event time. The design will use relational constraints and indexes. Do not seed fake operational data or present static placeholder metrics as live functionality.

## Product quality
Responsive desktop/mobile layout; clear error handling; server-side validation; secure authentication and authorization; accessible labels, focus states, and sensible contrast; maintainable separation of client, API, and data responsibilities. Database migrations and installation instructions must be committed. Tests must cover core business rules and permissions.

## Scope exclusions for first release
No payment processing, live GPS, route optimization, external courier integration, SMS/email provider integration, or map API dependency. These may be documented as future work. No feature should be shown as working unless implemented and tested.

## Decisions to confirm during implementation
- Status vocabulary and permitted transitions.
- Public tracking fields and whether tracking is available before login.
- Booking cancellation rules.
- Minimum sender/recipient fields.
- Staff assignment model.

## Acceptance criteria
- Customer registration/login, booking creation, and own-booking view work end-to-end.
- Tracking reference is unique and parcel lookup returns the associated status timeline.
- Staff can add valid status events; invalid transitions and unauthorized access are rejected.
- Admin functions are protected and work on persisted data.
- Search/filters match expected criteria; no fabricated counts or interactions.
- Desktop/mobile layout supports primary workflows and communicates validation errors.
- Test cases, installation steps, and known limitations are documented.
