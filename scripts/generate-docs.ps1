$docsPath = "docs"

function Write-Doc {
    param (
        [string]$FileName,
        [string]$Content
    )

    $path = Join-Path $docsPath $FileName
    Set-Content -Path $path -Value $Content
}

Write-Host ""
Write-Host "======================================================="
Write-Host "ENTERPRISE CONSTRUCTION PLATFORM DOCS GENERATOR"
Write-Host "======================================================="
Write-Host ""

# =========================================================
# GLOBAL VARIABLES
# =========================================================

$currentDate = Get-Date -Format "yyyy-MM-dd HH:mm:ss"

# =========================================================
# 00_PROJECT_OVERVIEW
# =========================================================

Write-Doc "00_PROJECT_OVERVIEW.md" @"
# PROJECT OVERVIEW

## PROJECT NAME
Construction Platform

---

## PROJECT TYPE
Enterprise Construction Management Platform

---

## CURRENT DEVELOPMENT STAGE
Core Architecture + Engineering Collaboration System

---

## SYSTEM PURPOSE

Build a complete enterprise operating system for construction companies.

The system focuses on:
- Project management
- Engineering collaboration
- Construction workflows
- Approval cycles
- Document management
- Procurement
- QA/QC
- Planning
- Cost control

---

## CURRENT STATUS

Stable enterprise architecture completed successfully.

Engineering module actively under development.

---

## IMPLEMENTED MODULES

- Authentication
- Dashboard
- Sidebar Layout
- Projects Module
- Dynamic Project Routing
- Engineering Module
- Shop Drawings
- Drawing Details
- Revision History
- Comment Dialogs

---

## FUTURE MODULES

- Procurement
- QA/QC
- Planning
- Cost Control
- Notifications
- Reporting
- Analytics
- AI Features

---

## TARGET COMPETITORS

- Procore
- Autodesk Construction Cloud
- Aconex

---

## LAST UPDATED
$currentDate
"@

# =========================================================
# 01_PROJECT_MASTER_CONTEXT
# =========================================================

Write-Doc "01_PROJECT_MASTER_CONTEXT.md" @"
# PROJECT MASTER CONTEXT

## MOST IMPORTANT ARCHITECTURE DECISION

The entire platform is PROJECT-CENTRIC.

Everything belongs inside projects.

This decision controls:
- Routing
- Workflows
- Engineering
- Procurement
- QA/QC
- Planning
- Cost Control

---

## APPROVED PROJECT STRUCTURE

Project
 ├── Overview
 ├── Contract Documents
 ├── Engineering
 ├── Procurement
 ├── QA/QC
 ├── Planning
 ├── Cost Control
 ├── Tasks
 ├── Reports

---

## CONTRACT DOCUMENTS

Approved sections:
- Tender Documents
- Contract
- BOQ
- Specifications

---

## ENGINEERING MODULE

Approved sections:
- Shop Drawings
- RFI
- Material Submittals
- Method Statements
- Design Drawings
- Quantity Survey
- Document Submittals

---

## IMPORTANT BUSINESS DECISION

Project Controls was split into:
- Planning
- Cost Control

This improved enterprise workflow clarity.

---

## CURRENT IMPLEMENTED ENGINEERING FEATURES

- Drawings table
- Search
- Filters
- Drawing details
- Revision history
- Comment dialog
- Consultant review UI

---

## UI PHILOSOPHY

Enterprise professional design:
- Minimal
- Calm
- Clean
- Spacious
- Premium feel

Avoid:
- Random colors
- Crowded layouts
- Consumer-style UI

---

## TECH STACK

Frontend:
- Next.js
- TypeScript
- Tailwind
- shadcn/ui

Backend:
- NestJS
- Prisma
- PostgreSQL
- JWT

---

## DEVELOPMENT STYLE

Workflow-first enterprise development.

Real construction business logic is more important than visual features.

---

## LAST UPDATED
$currentDate
"@

# =========================================================
# 02_CURRENT_PROGRESS
# =========================================================

Write-Doc "02_CURRENT_PROGRESS.md" @"
# CURRENT PROGRESS

## COMPLETED SUCCESSFULLY

### Authentication
- JWT login
- Axios interceptors
- Prisma authentication
- Admin seeding

### Frontend Foundation
- Sidebar
- Layout system
- Shared UI
- Dashboard foundation

### Projects Module
- Projects list
- Dynamic routes
- Project overview

### Engineering Module
- Shop drawings page
- Drawing table
- Search
- Filters
- Create drawing dialog
- Drawing details
- Revision history
- Comment dialog

### Documentation System
- Enterprise docs architecture
- References structure
- Documentation generator

---

## CURRENT ACTIVE WORK

Engineering collaboration workflow.

---

## CURRENT FRONTEND STATUS

Strong architecture foundation completed.

UI direction approved.

---

## CURRENT BACKEND STATUS

Authentication completed.

Engineering APIs still pending.

---

## IMMEDIATE NEXT STEPS

1. Persistent engineering database
2. File uploads
3. PDF viewer
4. Comment persistence
5. Approval workflow
6. Notifications
7. Procurement module

---

## LAST UPDATED
$currentDate
"@

# =========================================================
# 16_DECISIONS_LOG
# =========================================================

Write-Doc "16_DECISIONS_LOG.md" @"
# DECISIONS LOG

## ENGINEERING INSIDE PROJECTS
STATUS: APPROVED

Engineering must always belong to projects.

Global engineering module rejected.

---

## PROJECT CONTROLS SPLIT
STATUS: APPROVED

Split into:
- Planning
- Cost Control

Reason:
Better enterprise workflow organization.

---

## ENTERPRISE UI DIRECTION
STATUS: APPROVED

UI should be:
- Minimal
- Premium
- Spacious
- Professional

---

## FEATURE-BASED ARCHITECTURE
STATUS: APPROVED

Modules contain:
- components
- pages
- services
- hooks
- types

---

## WORKFLOW-FIRST DEVELOPMENT
STATUS: APPROVED

Real workflows prioritized over cosmetic features.

---

## LAST UPDATED
$currentDate
"@

# =========================================================
# 17_DEBUGGING_HISTORY
# =========================================================

Write-Doc "17_DEBUGGING_HISTORY.md" @"
# DEBUGGING HISTORY

## 401 UNAUTHORIZED

Problem:
Authentication failed repeatedly.

Cause:
Wrong credentials and backend auth mismatch.

Fix:
Correct Prisma user + JWT setup.

---

## BACKEND CONNECTION FAILURE

Problem:
ECONNREFUSED localhost:4000

Cause:
Backend server not running.

Fix:
Run NestJS backend correctly.

---

## WRONG API PORT

Problem:
Frontend hit localhost:3000 instead of backend.

Cause:
Incorrect axios baseURL.

Fix:
Changed API URL to localhost:4000.

---

## projects.map is not a function

Cause:
Frontend received HTML instead of API JSON.

Reason:
Frontend calling itself instead of backend.

Fix:
Correct backend API URL.

---

## DIALOG TITLE ERROR

Problem:
DialogContent requires DialogTitle.

Fix:
Always include DialogTitle in dialogs.

---

## NEXT.JS PAGE EXPORT ERROR

Problem:
Default export is not a React Component.

Fix:
Ensure page exports valid component.

---

## NETWORK ERROR

Cause:
Backend unavailable.

Fix:
Restart backend server.

---

## LESSON LEARNED

Frontend/backend port separation is critical.

Frontend:
localhost:3000

Backend:
localhost:4000

---

## LAST UPDATED
$currentDate
"@

# =========================================================
# 30_DAILY_DEV_LOG
# =========================================================

Write-Doc "30_DAILY_DEV_LOG.md" @"
# DAILY DEV LOG

## MAJOR COMPLETED WORK

- Next.js setup
- NestJS setup
- Prisma setup
- JWT authentication
- Sidebar
- Dashboard foundation
- Projects module
- Dynamic routing
- Engineering module
- Shop drawings
- Revision history
- Comment dialog
- Documentation architecture

---

## MAJOR ARCHITECTURE DECISIONS

- Project-centric architecture
- Engineering inside projects
- Planning + Cost Control split
- Workflow-first development

---

## MAJOR DEBUGGING SESSIONS

- 401 Unauthorized
- Axios localhost issues
- projects.map error
- Next.js export issues
- DialogTitle issues
- Backend connectivity issues

---

## CURRENT PRIORITY

Engineering collaboration workflows.

---

## NEXT PRIORITIES

- Backend integration
- File uploads
- PDF viewer
- Workflow engine
- Notifications

---

## LAST UPDATED
$currentDate
"@

# =========================================================
# 31_PROJECT_HISTORY
# =========================================================

Write-Doc "31_PROJECT_HISTORY.md" @"
# PROJECT HISTORY

## PHASE 1 — FOUNDATION

- Setup frontend
- Setup backend
- Setup Prisma
- Setup PostgreSQL
- Setup authentication

---

## PHASE 2 — CORE UI

- Sidebar
- Layout
- Shared components
- Dashboard foundation

---

## PHASE 3 — PROJECTS

- Projects list
- Project overview
- Dynamic routing

---

## PHASE 4 — ENGINEERING

- Engineering workspace
- Shop drawings
- Drawing details
- Revision history
- Comment dialogs

---

## PHASE 5 — DOCUMENTATION

- Docs architecture
- References system
- Documentation generator
- Enterprise memory system

---

## CURRENT PHASE

Engineering collaboration system.

---

## LAST UPDATED
$currentDate
"@

# =========================================================
# 32_PROJECT_VISION
# =========================================================

Write-Doc "32_PROJECT_VISION.md" @"
# PROJECT VISION

## LONG TERM GOAL

Build a world-class enterprise construction operating system.

---

## TARGET USERS

- Contractors
- Consultants
- Engineers
- QA/QC Teams
- Procurement Teams
- Executives

---

## TARGET QUALITY

Comparable to:
- Procore
- Autodesk Construction Cloud
- Aconex

---

## FUTURE DIRECTION

- AI workflows
- Smart approvals
- OCR
- AI summaries
- AI engineering assistant

---

## CORE DIFFERENTIATOR

Real construction workflows + enterprise UX.

---

## LAST UPDATED
$currentDate
"@

# =========================================================
# 37_FEATURE_STATUS_TRACKER
# =========================================================

Write-Doc "37_FEATURE_STATUS_TRACKER.md" @"
# FEATURE STATUS TRACKER

| Feature | Status |
|---|---|
| Authentication | Completed |
| Dashboard | Completed |
| Sidebar | Completed |
| Projects Module | Completed |
| Dynamic Routing | Completed |
| Engineering Module | In Progress |
| Shop Drawings | In Progress |
| Drawing Details | In Progress |
| Revision History | In Progress |
| Comments System | In Progress |
| Procurement | Planned |
| QA/QC | Planned |
| Planning | Planned |
| Cost Control | Planned |
| Notifications | Planned |
| Reporting | Planned |

---

## LAST UPDATED
$currentDate
"@

# =========================================================
# 50_AI_COLLABORATION_CONTEXT
# =========================================================

Write-Doc "50_AI_COLLABORATION_CONTEXT.md" @"
# AI COLLABORATION CONTEXT

## USER ROLE

- Construction domain expert
- Workflow reviewer
- Business logic owner
- UX reviewer

---

## AI ROLE

- Architecture
- Frontend engineering
- Backend engineering
- Workflow implementation
- Enterprise UI guidance
- Debugging

---

## DEVELOPMENT STYLE

Collaborative enterprise system development.

---

## IMPORTANT PRINCIPLES

- Workflow-first
- Enterprise quality
- Modular architecture
- Real construction logic
- Long-term scalability

---

## IMPORTANT UI RULES

- Avoid consumer app design
- Avoid random colors
- Maintain enterprise feel
- Use large spacing
- Use clean layouts

---

## IMPORTANT ARCHITECTURE RULES

- Everything belongs inside projects
- Avoid global engineering
- Use feature-based structure
- Separate frontend/backend clearly

---

## LAST UPDATED
$currentDate
"@

# =========================================================
# 51_CURRENT_SESSION_STATE
# =========================================================

Write-Doc "51_CURRENT_SESSION_STATE.md" @"
# CURRENT SESSION STATE

## CURRENT ACTIVE MODULE

Engineering

---

## CURRENT ACTIVE FEATURE

Shop Drawings Workflow

---

## LAST IMPLEMENTED FEATURES

- Drawings table
- Search
- Filters
- Drawing details
- Revision history
- Comment dialog

---

## CURRENT PENDING WORK

- Backend integration
- Persistent database
- File uploads
- PDF viewer
- Notifications
- Approval workflow

---

## CURRENT UI STATUS

Enterprise direction approved and stable.

---

## CURRENT ARCHITECTURE STATUS

Strong foundation completed.

---

## IMMEDIATE NEXT STEP

Build engineering backend APIs.

---

## LAST UPDATED
$currentDate
"@

# =========================================================
# 52_NEXT_SESSION_PROMPT
# =========================================================

Write-Doc "52_NEXT_SESSION_PROMPT.md" @"
# NEXT SESSION PROMPT

We are building an enterprise construction management platform.

Current stack:
- Next.js frontend
- NestJS backend
- Prisma ORM
- PostgreSQL

Current architecture:
Project-centric enterprise architecture.

Everything belongs inside projects.

Current active module:
Engineering

Current active feature:
Shop Drawings Workflow

Current completed features:
- Authentication
- Sidebar
- Projects
- Dynamic routing
- Shop drawings
- Revision history
- Comment dialogs

Current priorities:
- Backend integration
- File uploads
- PDF viewer
- Approval workflow

Important:
Read the docs folder first before continuing development.

---

## LAST UPDATED
$currentDate
"@

# =========================================================
# 60_CRITICAL_CONTEXT
# =========================================================

Write-Doc "60_CRITICAL_CONTEXT.md" @"
# CRITICAL CONTEXT

## CRITICAL RULES

- Everything belongs inside projects
- Engineering is NOT global
- Enterprise UI only
- Workflow-first development
- Real construction logic first

---

## IMPORTANT PORTS

Frontend:
localhost:3000

Backend:
localhost:4000

---

## IMPORTANT TECH STACK

Frontend:
- Next.js
- Tailwind
- shadcn/ui

Backend:
- NestJS
- Prisma
- PostgreSQL

---

## IMPORTANT DEVELOPMENT RULES

- Use modular architecture
- Use feature-based structure
- Avoid duplicated logic
- Avoid random routing

---

## CURRENT SYSTEM STATUS

Stable architecture foundation completed.

Engineering workflows under development.

---

## LAST UPDATED
$currentDate
"@

# =========================================================
# 63_DO_NOT_BREAK
# =========================================================

Write-Doc "63_DO_NOT_BREAK.md" @"
# DO NOT BREAK

## NEVER BREAK THESE RULES

- Never move engineering outside projects
- Never flatten workflows
- Never mix business logic into UI
- Never use random UI styles
- Never break modular structure
- Never couple frontend and backend directly

---

## ALWAYS MAINTAIN

- Enterprise UX
- Workflow-first architecture
- Real construction logic
- Large spacing
- Clean layouts
- Feature-based structure

---

## IMPORTANT WARNING

This system is evolving into a full enterprise construction operating system.

Architecture consistency is critical.

---

## LAST UPDATED
$currentDate
"@

Write-Host ""
Write-Host "======================================================="
Write-Host "PROJECT DOCUMENTATION GENERATED SUCCESSFULLY"
Write-Host "======================================================="
Write-Host ""