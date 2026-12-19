# MVP implementation notes

## Initial working release

The first implementation provides a single-page operations dashboard with account sign-in, a parcel booking dialog, customer shipment register, courier staff status advancement, administrator courier-role management, and reference-based tracking. Data is stored in the managed relational database. Tracking results deliberately omit sender and recipient addresses.

## Status flow

The current state machine supports: booked → pickup scheduled or picked up; pickup scheduled → picked up; picked up → in transit; in transit → out for delivery; out for delivery → delivered or delivery failed; delivery failed → out for delivery, in transit, or cancelled. Terminal delivered and cancelled states do not transition further. The server is authoritative and rejects invalid transitions.

## Account model

The initialized Web project uses Manus OAuth for login, which provisions an authenticated user profile in the project database. Application roles are separate: customer by default, staff granted by an administrator, and administrator by the project owner role. Users without authenticated sessions can submit a public tracking-reference lookup that returns status history and avoids exposing address details.

## Known first-release limitations

This build has no payment handling, live location, notifications, courier-provider integrations, pricing calculator, or external tracking link. Public tracking references are unguessable random values; the tracking view exposes status, timestamps, and recorded location only. The sign-in experience uses the platform account provider rather than a custom password registration form.
