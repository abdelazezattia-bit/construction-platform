import {
  SelectGroup,
  SelectItem,
  SelectLabel,
} from "@/shared/ui/select";

import { formatCurrency } from "@/shared/utils";

import {
  BudgetLine,
  CostClassification,
} from "@/modules/project-controls/types/project-controls.types";

import {
  COST_CLASSIFICATION_LABELS,
  HEAD_OFFICE_CATEGORY_LABELS,
  INDIRECT_CATEGORY_LABELS,
} from "@/modules/project-controls/constants";

const ORDER: CostClassification[] = [
  "DIRECT",
  "INDIRECT",
  "HEAD_OFFICE",
];

function reference(line: BudgetLine) {
  if (
    line.costClassification === "DIRECT"
  ) {
    if (!line.boqItem) {
      return null;
    }

    return line.boqItem.location
      ? `BOQ ${line.boqItem.itemNumber} (${line.boqItem.location})`
      : `BOQ ${line.boqItem.itemNumber}`;
  }

  if (
    line.costClassification === "INDIRECT" &&
    line.indirectCategory
  ) {
    return INDIRECT_CATEGORY_LABELS[
      line.indirectCategory
    ];
  }

  if (
    line.costClassification ===
      "HEAD_OFFICE" &&
    line.headOfficeCategory
  ) {
    return HEAD_OFFICE_CATEGORY_LABELS[
      line.headOfficeCategory
    ];
  }

  return null;
}

// Renders a budget-line <Select>'s options grouped by cost
// classification (Direct / Indirect / Head Office), so whoever is
// linking a purchase order picks the right cost bucket deliberately.
export default function BudgetLineOptions({
  lines,
}: {
  lines: BudgetLine[];
}) {
  return (
    <>
      {ORDER.map((classification) => {
        const group = lines.filter(
          (line) =>
            line.costClassification ===
            classification,
        );

        if (!group.length) {
          return null;
        }

        return (
          <SelectGroup key={classification}>
            <SelectLabel>
              {
                COST_CLASSIFICATION_LABELS[
                  classification
                ]
              }
            </SelectLabel>

            {group.map((line) => {
              const ref = reference(line);
              const remaining =
                line.budgetedAmount -
                line.actualAmount;

              return (
                <SelectItem
                  key={line.id}
                  value={line.id}
                >
                  {ref
                    ? `${ref} — `
                    : ""}
                  {line.description} (
                  {formatCurrency(
                    remaining,
                  )}{" "}
                  remaining)
                </SelectItem>
              );
            })}
          </SelectGroup>
        );
      })}
    </>
  );
}
