# WhatsApp Friends Manager

## Current State
New project with empty backend and no frontend components.

## Requested Changes (Diff)

### Add
- Friends data model: name, phone number (WhatsApp), profile photo URL, notes, tags/groups, date added
- CRUD operations: add friend, get all friends, update friend, delete friend
- Search friends by name or phone number
- Import/export friends list (bulk upload via CSV-like data entry)
- Frontend: contact list view with search, add/edit friend form, friend detail card

### Modify
- N/A (new project)

### Remove
- N/A

## Implementation Plan
1. Generate Motoko backend with Friend data type and CRUD + search APIs
2. Select blob-storage for profile photo uploads
3. Build React frontend with:
   - Friends list page with search bar and contact cards
   - Add/Edit friend modal/form (name, phone, photo, notes)
   - Delete confirmation
   - Bulk import via text/CSV paste
   - WhatsApp deep link button per contact
