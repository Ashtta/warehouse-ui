# Design notes

## Interpretation and assumptions

- A1 is rendered as a dedicated transfer point and is not one of the 24 storage locations. A load creates a pallet at the selected storage bay as one atomic API operation, representing palletization at A1 and instant transfer. An unload deletes the pallet record, representing return to A1 and removal from warehouse stock.
- Each storage bay holds at most one pallet; each pallet has a unique pallet number and barcode. Quantities are positive integer units. Storage coordinates are generated for A1–E5, and all 24 non-A1 cells are capacity-bearing locations.
- Warehouse data is shared by all authenticated accounts. Location reads and shuttle status are available to all roles. Admins and technicians can load/unload; admins and auditors can read analytics. Admins can create auditor/technician accounts, change roles/reset passwords, and disable access.

## Architecture and data relationships

The React SPA calls a Django REST Framework API using short-lived bearer access tokens. Django's built-in users have a one-to-one `Profile` role. `Location` identifies each grid cell; a `Pallet` has a one-to-one location constraint, ensuring no two pallets can occupy one bay. `Shuttle` stores the single shuttle's identifier, status and battery. `OccupancySnapshot` stores reproducible daily synthetic history. SQLite supports local evaluation through `SQLITE_PATH`.

The UI polls locations every four seconds, satisfying the five-second cross-session refresh expectation under normal response times. It shows distinct labels and shapes/icons for free, occupied and transfer cells; occupied cells open pallet details. Responsive layout collapses the navigation and panels for mobile widths.

## Validation and failures

The API rejects A1 as a destination, invalid locations, occupied destinations, duplicate pallet numbers/barcodes, nonpositive or excessively large quantities, and invalid unload targets. Database uniqueness and one-to-one constraints backstop API checks. Operations are transactional; unload locks its location row where supported and returns a conflict for an empty bay. Invalid credentials produce a generic message. Admins cannot disable their own account. Disabled users cannot authenticate. Passwords are hashed by Django.

## Dashboard history

The chart shows seven synthetic end-of-day occupancy snapshots, with free capacity calculated as 24 minus that day's occupied count. These fixed reproducible sample points are not event-sourced and do not claim to be historical measurements of current demo pallets. The current occupied/free metrics and pallet list are live. The seed command overwrites those seven snapshot dates idempotently.

## Trade-offs and deferred work

The assessment models immediate shuttle completion; there is no movement queue, hardware adapter, animation or concurrent operation workflow. JWT access tokens are kept in browser local storage for implementation simplicity; a production system should consider refresh-token lifecycle and secure cookie storage. SQLite is intended for the evaluator's local run only; hosting must use durable managed relational storage. There is no audit log, pagination, password reset email or CSRF-protected cookie auth. Synthetic seed data and demo accounts are assessment-only.
