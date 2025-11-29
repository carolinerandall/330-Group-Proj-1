CrimsonBookStore Project — Technical Specification Context File

This file provides authoritative project context for Cursor. Cursor must use this file to understand project requirements, constraints, and expectations before generating any code.

1. Purpose of This Document

This document defines the full technical context needed for Cursor to generate the CrimsonBookStore web application.
It specifies:

Functional requirements

Non-functional requirements

Architecture

Database schema requirements

Business rules

API expectations

Frontend expectations

Folder structure

Styling guidelines

Entity definitions

System workflows

Cursor behavior rules

This document must not be altered by Cursor unless instructed. Code must never appear inside this file.

2. High-Level System Description

CrimsonBookStore is a used-book e-commerce platform with:

Two user types: Customer and Admin

A public book browsing experience

Customer account creation + login

Customer shopping cart + checkout

Customer sell submissions ("Sell to Bookstore")

Admin dashboards for:

Reviewing sell submissions

Inventory management

Purchase order management

User management

A MySQL database

Backend implemented as C# ASP.NET Core Web API

Frontend implemented with HTML / CSS / Vanilla JavaScript

3. System Architecture Requirements
3.1 Frontend

HTML/CSS/JS (plain JavaScript)

All data fetched from the Web API (no hard-coded state)

Must include pages for:

Home (book browsing)

Book detail page

Login page

Signup page

Customer dashboard

Sell submission form

Shopping cart

Checkout

Purchase history

Admin dashboard

Admin inventory management page

Admin sell submissions review page

Admin purchase orders page

Admin user list page

Frontend styling theme:

Clean, bookstore aesthetic

Warm tones (light beige, burgundy, soft browns)

UI must be functional first; style is secondary

No frameworks required

Must remain responsive

3.2 Backend

C# ASP.NET Core Web API

Backend responsibilities:

User authentication

Authorization (Customer vs Admin)

CRUD operations for all entities

Inventory updates

Sell submission workflows

Order creation + status management

Enforced business rules

RESTful JSON responses

4. Database Requirements (MySQL)

Cursor must understand that ALL backend logic must match the database schema.
If the backend calls a table or field, it must exist in the SQL.

4.1 Required Tables

Tables must be clearly named and normalized (3NF):

1. Users

Stores login credentials and user type.

2. Books

Main inventory of books for sale.

3. SellSubmissions

Tracks customers offering books to the bookstore.

4. PurchaseOrders

Tracks confirmed customer purchases.

5. OrderLineItems

Links books to purchase orders.

6. ShoppingCart

A persistent database-based shopping cart.

7. ShoppingCartItems

Links books to cart with quantities.

(Cursor may add secondary tables only if necessary.)

4.2 Required Fields

Each table must include:

Primary key

Foreign keys (where relevant)

NOT NULL constraints

Field types appropriate for MySQL

Status fields where applicable

Timestamps (CreatedAt, UpdatedAt)

5. Core Business Logic (Enforced Rules)
5.1 User Logic

Users can create accounts and log in.

Users must have one of two roles:

Customer

Admin

User passwords must be stored securely (hashed).

Admins:

Can log into a separate admin dashboard.

Cannot access customer views.

5.2 Book Inventory Logic

Each book must have a unique ISBN.

Different editions = separate records.

StockQuantity increments when:

Admin adds a book

A sell submission is approved

StockQuantity decrements when:

A purchase order is created

Only available books (StockQuantity > 0) appear in customer search.

SellingPrice must be greater than AcquisitionCost.

5.3 Sell Submission Logic

Customer must be logged in to submit.

Submission includes:

Title, Author

ISBN

Edition

Condition (new/good/fair)

Course/Major

AskingPrice

Submission status flow:

Pending

Approved

Rejected

Approving a submission must:

Create a new Book record every time (do NOT merge automatically)

Initialize StockQuantity to 1 or increment a matching existing record only if ISBN+Edition exactly match (based on your instructions).

5.4 Shopping Cart Logic

Must be database-backed, not localStorage.

Cart only for logged-in customers.

One active cart per customer.

Adding book:

Allowed only if StockQuantity ≥ 1

Quantity rules:

Cannot exceed available stock

Updating quantity follows same rule.

5.5 Checkout + Purchase Order Logic

Checkout steps:

Validate cart items against inventory

Create new purchase order

Create all order line items

Atomically decrement stock quantities

Clear the cart

Order status flow (Admin only):

New → Processing → Shipped/Fulfilled → Complete

Or Cancelled

Cancellation must restock items.

6. Search & Browsing Requirements

Search by:

Title

Author

ISBN

Major

Course

Book detail page must show:

Title

Author

ISBN

Edition

Condition

Price

Course/Major

7. API Requirements

Cursor must generate the Web API with routes for:

Authentication

Users

Books

Sell submissions

Shopping cart

Purchase orders

Order line items

Admin actions

APIs must reflect:

Consistent naming

RESTful style

JSON responses

Matching MySQL schema

8. Required System Workflows
8.1 Customer Workflows

Create account

Login/logout

Browse books

Search books

View book detail

Add to cart

Update cart

Checkout

View purchase history

Submit book for selling

8.2 Admin Workflows

Login as admin

Manage books

Review/approve/reject sell submissions

View and update purchase orders

View all users

9. Required Management Queries

Cursor must generate SQL later for:

Low stock alerts

Inventory valuation

Condition breakdown

Slow movers

Course demand

Monthly revenue

Top selling books

Average order value

Customer order frequency

Revenue by condition

Pending submissions

Top submitting customers

Rejection analysis

Average acquisition cost

Approval conversion rate

New users

Inactive users

Admin approval counts

Data discrepancy checks

Search term trends (conceptual)

10. Required Folder Structure (Backend + Frontend)
10.1 Backend (ASP.NET Core Web API)
/backend
  /Controllers
  /Models
  /DTOs
  /Services
  /Repositories
  /Database
  /Migrations
  /Auth
  appsettings.json
  Program.cs
  Startup.cs (if applicable)

10.2 Frontend
/frontend
  /css
  /js
  /assets
  /pages
  index.html

11. How Cursor Must Use This Document

Cursor MUST:

Treat this file as authoritative project truth.

Use it before generating ANY code.

Ensure all code:

Matches database schema

Uses correct table and field names

Follows business rules

Produces a functional Web API + frontend system

Never invent new requirements unless the user approves.

Ask for clarification if:

Any requirement conflicts

Any behavior is ambiguous

A feature requires assumptions

Keep naming consistent across SQL, backend, and frontend.

Ensure:

No endpoints exist without database support

No fields are referenced that do not exist

No tables are missing if used in code

Cursor must NOT:

Include hallucinated fields

Create undocumented behaviors

Change requirements on its own

Add code inside this context file

Remove or modify sections unless instructed

12. Output Requirements for Cursor

Whenever Cursor generates content:

Backend code must be complete and reference actual tables.

Frontend must correctly call API endpoints.

SQL must be valid MySQL syntax.

Sample data must be realistic.

All required management queries must be included in the SQL file.

All features must be functional based on this context.