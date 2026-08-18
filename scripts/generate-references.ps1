$referencesPath = "references"

function Write-Readme {
    param (
        [string]$Folder,
        [string]$Title,
        [string]$Purpose,
        [string[]]$Examples
    )

    $folderPath = Join-Path $referencesPath $Folder

    $readmePath = Join-Path $folderPath "README.md"

    $examplesText = ""

    foreach ($example in $Examples) {
        $examplesText += "- $example`n"
    }

$content = @"
# $Title

## PURPOSE

$Purpose

---

## WHAT TO STORE HERE

$examplesText

---

## IMPORTANT NOTES

- Keep references organized
- Use clear filenames
- Avoid duplicate references
- Prefer high-quality screenshots
- Prefer real construction workflows
- Preserve enterprise UX direction

---

## WHY THIS MATTERS

This folder helps preserve:
- Product direction
- Workflow quality
- UI consistency
- Real-world business logic
- Enterprise standards

---

## LAST UPDATED

$(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
"@

    Set-Content -Path $readmePath -Value $content
}

Write-Host ""
Write-Host "========================================="
Write-Host "GENERATING REFERENCES DOCUMENTATION"
Write-Host "========================================="
Write-Host ""

Write-Readme `
    -Folder "01_UI_INSPIRATIONS" `
    -Title "UI INSPIRATIONS" `
    -Purpose "Store enterprise UI references and inspiration." `
    -Examples @(
        "Dashboard screenshots",
        "Cards",
        "Tables",
        "Navigation layouts",
        "Enterprise SaaS UI"
    )

Write-Readme `
    -Folder "02_WORKFLOW_REFERENCES" `
    -Title "WORKFLOW REFERENCES" `
    -Purpose "Store workflow diagrams and approval flows." `
    -Examples @(
        "Approval cycles",
        "Review workflows",
        "Construction processes"
    )

Write-Readme `
    -Folder "03_CONSTRUCTION_FORMS" `
    -Title "CONSTRUCTION FORMS" `
    -Purpose "Store real construction forms and templates." `
    -Examples @(
        "RFI forms",
        "NCR forms",
        "Inspection forms",
        "MIR forms"
    )

Write-Readme `
    -Folder "04_PROCORE_REFERENCES" `
    -Title "PROCORE REFERENCES" `
    -Purpose "Store Procore screenshots and workflow references." `
    -Examples @(
        "Navigation",
        "Dashboards",
        "Document control",
        "Project workflows"
    )

Write-Readme `
    -Folder "05_ACONEX_REFERENCES" `
    -Title "ACONEX REFERENCES" `
    -Purpose "Store Aconex workflow references." `
    -Examples @(
        "Transmittals",
        "Approvals",
        "Revision systems"
    )

Write-Readme `
    -Folder "06_AUTODESK_REFERENCES" `
    -Title "AUTODESK REFERENCES" `
    -Purpose "Store Autodesk Construction Cloud references." `
    -Examples @(
        "Document viewer",
        "Coordination tools",
        "Issue tracking"
    )

Write-Readme `
    -Folder "07_DRAWING_SAMPLES" `
    -Title "DRAWING SAMPLES" `
    -Purpose "Store sample engineering drawings." `
    -Examples @(
        "Shop drawings",
        "Design drawings",
        "PDF drawing sets"
    )

Write-Readme `
    -Folder "08_PDF_EXAMPLES" `
    -Title "PDF EXAMPLES" `
    -Purpose "Store enterprise PDF examples." `
    -Examples @(
        "Submittals",
        "Reports",
        "Logs",
        "Engineering PDFs"
    )

Write-Readme `
    -Folder "09_MOBILE_UI" `
    -Title "MOBILE UI" `
    -Purpose "Store mobile UI references." `
    -Examples @(
        "Field engineer apps",
        "Mobile dashboards",
        "Responsive layouts"
    )

Write-Readme `
    -Folder "10_DASHBOARD_IDEAS" `
    -Title "DASHBOARD IDEAS" `
    -Purpose "Store dashboard inspirations." `
    -Examples @(
        "KPIs",
        "Charts",
        "Project summaries"
    )

Write-Readme `
    -Folder "11_REPORT_SAMPLES" `
    -Title "REPORT SAMPLES" `
    -Purpose "Store reporting examples." `
    -Examples @(
        "Progress reports",
        "Executive summaries",
        "Site reports"
    )

Write-Readme `
    -Folder "12_QAQC_REFERENCES" `
    -Title "QAQC REFERENCES" `
    -Purpose "Store QA/QC workflow references." `
    -Examples @(
        "Inspection workflows",
        "NCR tracking",
        "QA dashboards"
    )

Write-Readme `
    -Folder "13_PROCUREMENT_REFERENCES" `
    -Title "PROCUREMENT REFERENCES" `
    -Purpose "Store procurement workflow references." `
    -Examples @(
        "Material tracking",
        "Vendor workflows",
        "Purchase orders"
    )

Write-Readme `
    -Folder "14_PLANNING_REFERENCES" `
    -Title "PLANNING REFERENCES" `
    -Purpose "Store scheduling and planning references." `
    -Examples @(
        "Gantt charts",
        "Primavera screenshots",
        "Schedules"
    )

Write-Readme `
    -Folder "15_COST_CONTROL_REFERENCES" `
    -Title "COST CONTROL REFERENCES" `
    -Purpose "Store budgeting and cost control references." `
    -Examples @(
        "Forecast reports",
        "Budget tracking",
        "Cost dashboards"
    )

Write-Readme `
    -Folder "16_LOGOS_BRANDING" `
    -Title "LOGOS AND BRANDING" `
    -Purpose "Store branding references." `
    -Examples @(
        "Logos",
        "Brand systems",
        "Typography"
    )

Write-Readme `
    -Folder "17_COLOR_PALETTES" `
    -Title "COLOR PALETTES" `
    -Purpose "Store professional enterprise color systems." `
    -Examples @(
        "Neutral palettes",
        "Enterprise themes",
        "Dark mode references"
    )

Write-Readme `
    -Folder "18_ICON_SETS" `
    -Title "ICON SETS" `
    -Purpose "Store icon references." `
    -Examples @(
        "Construction icons",
        "Enterprise icon systems"
    )

Write-Readme `
    -Folder "19_UX_PATTERNS" `
    -Title "UX PATTERNS" `
    -Purpose "Store UX behavior references." `
    -Examples @(
        "Navigation flows",
        "Dialogs",
        "Tables",
        "Workflow UX"
    )

Write-Readme `
    -Folder "20_COMPETITOR_ANALYSIS" `
    -Title "COMPETITOR ANALYSIS" `
    -Purpose "Store competitor research." `
    -Examples @(
        "Strengths",
        "Weaknesses",
        "Feature comparisons",
        "UX analysis"
    )

Write-Host ""
Write-Host "========================================="
Write-Host "REFERENCES GENERATED SUCCESSFULLY"
Write-Host "========================================="
Write-Host ""