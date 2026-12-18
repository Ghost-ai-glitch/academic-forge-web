# EduSpark Hub

# PROJECT

Create a complete production-ready tutoring web application called EduCore.

IMPORTANT:

Think through the ENTIRE architecture before generating anything.

Do NOT start coding until the complete project structure has been planned.

Do NOT simplify requirements.

Do NOT skip features.

Do NOT leave placeholders.

Generate everything necessary.

Always update existing files instead of recreating them.

Never remove existing functionality unless explicitly instructed.

Every future modification must preserve backwards compatibility.

--------------------------------------------

# GOAL

Create a secure tutoring platform where students can:

• Register
• Login
• Access class notes
• Download past papers
• Download assignments
• View announcements
• View subscription status

Administrators should be able to manage everything from one dashboard.

The application must look modern and feel like a commercial SaaS platform.

--------------------------------------------

# TECH STACK

Frontend

HTML
CSS
JavaScript

Backend

Python Flask

Storage

NO SQL DATABASE.

Store data using structured text files.

Project must allow changing to SQLite/MySQL later without changing business logic.

--------------------------------------------

# DESIGN

Use modern SaaS design.

Rounded cards

Blue gradients

Dark navigation

Smooth animations

Glassmorphism

Responsive

Dark Mode

Light Mode

Professional typography

Loading animations

Hover effects

Toast notifications

Skeleton loading

No ugly bootstrap appearance.

--------------------------------------------

# USER TYPES

Administrator

Student

No public dashboard.

--------------------------------------------

# LOGIN

Login page

Register page

Forgot Password

Remember Me

Password visibility toggle

Email validation

Password hashing

Sessions

Auto logout

Protected routes

--------------------------------------------

# ADMIN

Administrator dashboard must include

Student Management

Approve registrations

Suspend students

Activate students

Delete students

Reset passwords

Search students

Subscription Management

Activate subscription

Deactivate subscription

Renew subscription

Expiry date

View expired students

View active students

Material Management

Upload notes

Upload assignments

Upload PDFs

Upload videos

Upload PowerPoints

Upload ZIP files

Delete files

Edit metadata

Announcement Management

Create announcements

Delete announcements

Edit announcements

Dashboard Statistics

Total Students

Active Students

Expired Students

Files Uploaded

Recent Activity

--------------------------------------------

# STUDENT

Student dashboard should contain

Welcome card

Subscription status

Announcements

Latest uploads

Quick downloads

Recently viewed

Search

Profile

Change password

Logout

--------------------------------------------

# FILE LIBRARY

Categories

Notes

Past Papers

Assignments

Resources

Videos

Each file must have

Title

Subject

Grade

Year

Description

Upload date

Downloads

File type

Search tags

--------------------------------------------

# SEARCH

Instant search.

Search by

Title

Subject

Grade

Year

Keyword

--------------------------------------------

# STORAGE

Folder

/storage

contains

notes

pastpapers

assignments

resources

videos

announcements

--------------------------------------------

# DATA

Use

/students.txt

/subscriptions.txt

/admins.txt

/logs.txt

Each record should use JSON format, one object per line (JSON Lines), for easier parsing and future migration.

Example:

{"id":1,"name":"Jane Doe","email":"jane@example.com","password_hash":"...","subscription":"active","expiry":"2026-12-31","role":"student"}

--------------------------------------------

# SECURITY

Hash passwords.

Validate every input.

Escape HTML.

Sanitize uploads.

Restrict file types.

Maximum upload size.

Role-based authorization.

Secure sessions.

No client-side authorization.

Never expose passwords.

Prevent directory traversal.

Prevent unauthorized downloads.

--------------------------------------------

# SUBSCRIPTIONS

Status

ACTIVE

EXPIRED

SUSPENDED

If expired

Allow login

Hide downloads

Show renewal notice

Prevent access to protected files

--------------------------------------------

# DOWNLOADS

Students can

Preview PDFs

Download files

View videos

Never upload.

Only administrators upload.

--------------------------------------------

# FILE ORGANIZATION

/storage

notes/

pastpapers/

assignments/

videos/

resources/

announcements/

--------------------------------------------

# PROJECT STRUCTURE

Create a modular architecture with:

routes/

controllers/

services/

middleware/

utils/

storage/

templates/

static/

Do not place business logic inside routes.

--------------------------------------------

# RESPONSIVENESS

Desktop

Tablet

Mobile

Large screens

--------------------------------------------

# ACCESSIBILITY

Keyboard navigation

ARIA labels

Color contrast

Visible focus states

--------------------------------------------

# PERFORMANCE

Lazy loading

Compressed assets

Caching where appropriate

Minimal JavaScript

--------------------------------------------

# FUTURE FEATURES

Prepare architecture for:

Payments

Email verification

SMS

Notifications

Online classes

Quizzes

Certificates

Attendance

SQLite

MySQL

--------------------------------------------

# CODE QUALITY

Write clean production-quality code.

Comment complex logic.

No duplicated code.

Reusable components.

Meaningful filenames.

Meaningful functions.

--------------------------------------------

# IMPORTANT

Before generating code:

1. Design the complete architecture.

2. Build every page.

3. Connect every page.

4. Connect every route.

5. Connect authentication.

6. Connect storage.

7. Verify every feature.

Only then generate the project.

Never ask unnecessary questions.

Use intelligent defaults.

Do not omit any required functionality.

The final project should run immediately after installation with minimal configuration.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://academic-forge-web.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/591612a9-84f0-4248-8466-65c854fe4605).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
