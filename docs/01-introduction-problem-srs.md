# Courier & Parcel Operations Platform

## Project introduction

### Project title

**Courier & Parcel Operations Platform**

### Project context

The Courier & Parcel Operations Platform is a web-based information system for a small courier service. It supports parcel booking, operational processing, delivery-status tracking, and administration through a shared application.

The system is intended for an academic project under IGNOU MCA_NEW, course MCSP-232. It provides a practical case for demonstrating frontend development, backend services, relational database design, role-based access, validation, search, testing, and deployment. The selected domain is informed by real-world courier experience, but the proposed system will be designed and implemented as a new project from scratch.

### Project purpose

Small courier teams may record bookings and delivery updates across paper forms, spreadsheets, or separate communication channels. This can make it difficult to retrieve parcel details, understand the current delivery status, and maintain consistent operational records. The proposed platform centralizes those tasks in a role-based web application.

### Project objectives

The project will:

1. Provide a structured way to create and maintain parcel bookings.
2. Assign unique tracking references to parcels and make status history available.
3. Allow authorized staff to update parcel processing and delivery progress.
4. Give administrators tools to manage accounts and review operational records.
5. Allow users to search for parcels and filter records by tracking reference, date, or status.
6. Protect account and operational functions through authentication, authorization, and input validation.
7. Produce a maintainable application with a relational database and documentation suitable for demonstration and viva examination.

### Intended users

- **Customer:** registers, submits a parcel booking, and checks parcel status.
- **Courier staff:** views assigned or operational parcels and records allowed status updates.
- **Administrator:** manages user accounts and operational records, reviews parcel activity, and maintains service configuration within the agreed project scope.

### Expected outcome

The expected outcome is a working web application with a responsive interface, server-side business rules, a relational database, authenticated user roles, and documented tests. The exact technology stack and data model will be confirmed during architecture and design. The initial idea shortlist proposed React, Node.js/Express, and PostgreSQL.

## Problem statement

A small courier service needs a reliable way to manage parcel information from booking through delivery. When booking details, staff assignments, and delivery updates are kept in separate records, staff may have difficulty finding the latest parcel status or retrieving a complete activity history. Customers may need to contact the service for updates because tracking information is not readily available. Administrators may also lack a consistent view of active, delayed, and completed parcels.

The problem addressed by this project is the absence of a single, role-controlled system that records parcel bookings, maintains status changes, supports parcel lookup, and provides administrators with basic operational oversight. The project will develop a web-based platform that stores these records in a relational database and presents appropriate functions to customers, courier staff, and administrators.

## Software Requirements Specification

### 1. Purpose and audience

This SRS defines the functional and non-functional requirements for the first academic release of the Courier & Parcel Operations Platform. It is intended for the student developer, project guide, evaluator, tester, and future maintainer. The requirements give a basis for design, implementation, and test-case preparation.

### 2. Product scope

The system will provide a browser-based application for parcel booking and basic courier operations. It will support customer, staff, and administrator roles. Customers can submit bookings and look up tracking progress. Staff can process parcel records and update permitted statuses. Administrators can review records and manage accounts and operational data.

The project is limited to a demonstration-scale courier workflow. It will not initially integrate with payment gateways, external map services, commercial courier APIs, SMS providers, or live GPS devices. Such integrations may be treated as future enhancements and will not be represented as implemented functions in the first release.

### 3. Definitions

| Term | Meaning |
|---|---|
| Parcel | A shipment record managed by the courier service. |
| Tracking reference | A unique identifier used to find a parcel and its status history. |
| Status event | A dated record of a parcel’s progress or exception. |
| Customer | A person who books a parcel or checks its tracking progress. |
| Staff | An authenticated operational user who processes parcels. |
| Administrator | An authorized user who manages accounts and oversees system records. |
| CRUD | Create, read, update, and delete operations. |

### 4. User classes and access

| User class | Main responsibilities | Access boundary |
|---|---|---|
| Customer | Create bookings, view own bookings, track parcels | Must not access another customer’s private booking data through authenticated functions. A public tracking view, if implemented, must expose only limited shipment information. |
| Courier staff | Search and process parcels, add status events | Can access operational parcel information required for assigned duties; cannot administer accounts or system roles. |
| Administrator | Manage users and service records, inspect system activity | Has administrative functions. Administrative access is restricted to accounts explicitly granted the admin role. |

### 5. Operating environment

- Client: current desktop and mobile web browsers.
- Application: responsive web frontend and server-side API.
- Data store: relational database.
- Network: internet or local network connection between browser, application server, and database.
- The final implementation stack and deployment environment will be recorded in the design and implementation documentation.

### 6. Assumptions and dependencies

1. Users have access to a supported browser and a network connection to the application.
2. An administrator provisions or approves staff accounts.
3. The courier workflow and parcel status names will be agreed before database design is finalized.
4. The project uses sample or authorized demonstration data during academic evaluation.
5. External notification, payment, map, and courier-provider services are not dependencies of the first release.

### 7. Functional requirements

Each requirement has a unique identifier for traceability.

#### Account and access management

- **FR-01 Registration:** On a user's first successful sign-in through the configured identity provider, the system shall create an application account with the default customer role.
- **FR-02 Input validation:** The system shall validate required booking fields, phone number format, weight range, and permitted field lengths before accepting parcel data.
- **FR-03 Login:** The system shall authenticate a registered user using valid credentials.
- **FR-04 Logout:** The system shall allow an authenticated user to end the current session.
- **FR-05 Role authorization:** The system shall restrict customer, staff, and administrator functions according to the authenticated account’s role.
- **FR-06 Account administration:** The administrator shall be able to view and update account status and role within the system’s authorization rules.

#### Parcel booking and management

- **FR-07 Create booking:** An authenticated customer or authorized staff member shall be able to create a parcel booking with sender, recipient, address, contact, parcel-description, and service details required by the agreed data model.
- **FR-08 Tracking reference:** The system shall assign a unique tracking reference to each accepted parcel booking.
- **FR-09 View bookings:** Customers shall be able to view their own bookings. Authorized staff and administrators shall be able to view operational parcel records.
- **FR-10 Update booking:** Authorized staff or administrators shall be able to update permitted parcel fields. The system shall preserve the tracking reference and record updates according to the audit design.
- **FR-11 Cancel booking:** The system shall allow cancellation only for bookings that meet the agreed cancellation rules and role permissions.
- **FR-12 Booking validation:** The system shall reject incomplete or invalid booking data and explain the fields that need correction.

#### Status tracking and operational processing

- **FR-13 Add status event:** Authorized staff shall be able to add a status event to a parcel with a status, timestamp, and optional note or location field as defined during design.
- **FR-14 Status history:** The system shall retain parcel status events in chronological order and display them to authorized users.
- **FR-15 Status progression:** The system shall enforce permitted status transitions defined during design. Invalid transitions shall be rejected with a clear message.
- **FR-16 Track parcel:** A user shall be able to search by tracking reference and see the parcel’s current status and permitted tracking history.
- **FR-17 Exception handling:** Staff shall be able to record a delivery exception or failed attempt with a reason, subject to permissions and validation rules.

#### Search, filtering, and dashboards

- **FR-18 Search parcels:** Authorized users shall be able to search parcel records by tracking reference and other approved search fields.
- **FR-19 Filter records:** Staff and administrators shall be able to filter records by status and date range. Additional filters may be added if supported by the final design.
- **FR-20 Customer dashboard:** The customer dashboard shall show the authenticated customer’s bookings and their current statuses.
- **FR-21 Staff dashboard:** The staff dashboard shall show operational parcel records relevant to staff processing.
- **FR-22 Administrator dashboard:** The administrator dashboard shall show summary counts and links to parcel and account management functions. Any counts displayed shall be derived from stored application data.

#### Error handling and auditability

- **FR-23 Clear feedback:** The system shall display a success or failure message after each user-initiated operation.
- **FR-24 Safe errors:** The system shall not expose passwords, database credentials, stack traces, or sensitive server details in user-facing error messages.
- **FR-25 Record status changes:** The system shall store who made each status change and when, subject to the final audit data model.

### 8. Non-functional requirements

- **NFR-01 Usability:** Common tasks such as booking a parcel, finding a tracking reference, and updating status shall use clear labels and consistent navigation.
- **NFR-02 Responsive design:** The interface shall adapt to mobile, tablet, and desktop viewport sizes without requiring horizontal scrolling for ordinary page content.
- **NFR-03 Security:** Passwords shall be stored using an appropriate one-way password-hashing method. Protected actions shall be authorized on the server, not only hidden in the frontend.
- **NFR-04 Data protection:** Customers shall only access their own private booking details through authenticated customer features. Public tracking, if enabled, shall reveal only fields approved for public display.
- **NFR-05 Input safety:** The application shall validate and normalize inputs on the server and use safe database access patterns to reduce injection and malformed-data risks.
- **NFR-06 Reliability:** Database and application failures shall produce controlled errors. The application shall not report a write as successful unless the operation has completed successfully.
- **NFR-07 Performance:** For the academic demonstration dataset and environment, ordinary searches and page loads should complete within a few seconds under normal use. The final report shall record the test environment and observed results.
- **NFR-08 Maintainability:** The source code shall separate user-interface, server/API, validation, and database responsibilities, and use descriptive names and comments where they clarify non-obvious logic.
- **NFR-09 Data integrity:** Tracking references shall be unique. Parcel records and their status history shall follow defined relational constraints and transaction rules.
- **NFR-10 Compatibility:** The application shall support current versions of common standards-compliant browsers available for project evaluation.
- **NFR-11 Accessibility:** Forms shall have associated labels, keyboard-operable controls, visible focus states, and sufficient text/background contrast for the selected design.
- **NFR-12 Backup and recovery:** Database backup and restore steps shall be documented for the chosen deployment environment.

### 9. External interface requirements

#### User interface

The application shall provide registration and login forms, role-specific dashboards, parcel booking and editing forms, parcel search and filter controls, tracking details, and administrative pages. The interface shall present validation errors near the relevant fields where practical.

#### Software interfaces

The browser frontend shall communicate with server-side application endpoints over HTTP using the agreed API format. The backend shall use a relational database driver or ORM for data access. The exact API routes, payloads, and database technology will be fixed during architecture and database design.

#### Hardware interfaces

No specialized hardware is required. Users access the application through a computer, tablet, or smartphone with a browser and network connection.

### 10. Data requirements

The database design is expected to include entities for user accounts, parcel bookings, parcel status events, and any supporting lookup or service records selected during design. A parcel shall be associated with its booking customer and have one or more status events. A status event shall identify the user who recorded it when that information is available.

The final schema shall define primary keys, foreign keys, uniqueness rules, required fields, and appropriate indexes. Data retention, deletion, and anonymization rules shall be documented before deployment with real personal data. Academic demonstrations should use synthetic or authorized records.

### 11. Use cases

| Use case | Primary actor | Result |
|---|---|---|
| Create application account | Customer | First successful identity-provider sign-in creates the customer's application account. |
| Sign in | Customer, staff, administrator | User is authenticated and sees the correct role-based area. |
| Book parcel | Customer or staff | Booking is stored and assigned a tracking reference. |
| Track parcel | Customer or permitted visitor | Current status and approved tracking details are displayed. |
| Update parcel status | Staff | A valid status event is stored with actor and time. |
| Search and filter parcels | Staff, administrator | Matching operational records are displayed. |
| Manage accounts | Administrator | Authorized account fields and role assignments are updated. |
| Review dashboard | Customer, staff, administrator | Role-appropriate records or summaries are displayed. |

### 12. Constraints

1. The project must remain achievable for one MCA student within the academic project schedule.
2. The first release must use a relational database.
3. The application must not depend on paid external services to demonstrate its core workflow.
4. Authentication and role checks must be implemented as real server-side controls.
5. Any feature not implemented and tested must not be presented as operational in the final demonstration or report.

### 13. Acceptance criteria

The first release will be considered ready for project evaluation when:

1. A customer can register, sign in, create a valid booking, and view that booking.
2. The system assigns unique tracking references and supports parcel lookup.
3. Authorized staff can add valid status events, and status history is displayed in order.
4. Invalid inputs and unauthorized requests are rejected with controlled feedback.
5. Customer, staff, and administrator access boundaries pass their corresponding tests.
6. Search and status/date filters return records that match the supplied criteria.
7. The application works at mobile and desktop widths without blocking core workflows.
8. The final test record, installation steps, and known limitations are documented.

### 14. Items to confirm during detailed design

The following decisions should be made before implementing the database schema and API:

- Final parcel status list and allowed status transitions.
- Whether public tracking is enabled and which fields it may show.
- Whether customers may cancel a booking and the exact cancellation rules.
- Which parcel fields are required for booking and which are optional.
- Whether staff assign parcels to themselves or an administrator assigns work.
- Whether an audit log includes booking edits in addition to status events.
- The selected implementation stack, deployment target, and backup procedure.

## Revision history

| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-19 | Initial project introduction, problem statement, and SRS draft for the selected concept. |
