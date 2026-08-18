"use client";

import { useEffect, useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { Button } from "@/shared/ui/button";

import { Input } from "@/shared/ui/input";

import { Label } from "@/shared/ui/label";

import { Textarea } from "@/shared/ui/textarea";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

import { updateProject } from "../services/projects.service";

import { Project, ProjectStatus } from "../types/projects.types";

const STATUSES: ProjectStatus[] = [
  "PLANNING",
  "IN_PROGRESS",
  "ON_HOLD",
  "COMPLETED",
];

function toDateInput(value?: string | null) {
  if (!value) return "";

  return value.slice(0, 10);
}

type Props = {
  project: Project;
  children: React.ReactNode;
};

export default function EditProjectDialog({
  project,
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [name, setName] = useState(
    project.name,
  );

  const [code, setCode] = useState(
    project.code,
  );

  const [description, setDescription] =
    useState(project.description ?? "");

  const [status, setStatus] =
    useState<ProjectStatus>(
      project.status,
    );

  const [progress, setProgress] = useState(
    String(project.progress),
  );

  const [startDate, setStartDate] = useState(
    toDateInput(project.startDate),
  );

  const [endDate, setEndDate] = useState(
    toDateInput(project.endDate),
  );

  const [location, setLocation] = useState(
    project.location ?? "",
  );

  const [contractValue, setContractValue] =
    useState(
      project.contractValue != null
        ? String(project.contractValue)
        : "",
    );

  const [ownerName, setOwnerName] = useState(
    project.ownerName ?? "",
  );

  const [consultantName, setConsultantName] =
    useState(
      project.consultantName ?? "",
    );

  const [
    mainContractorName,
    setMainContractorName,
  ] = useState(
    project.mainContractorName ?? "",
  );

  const queryClient = useQueryClient();

  useEffect(() => {
    if (!open) return;

    setName(project.name);
    setCode(project.code);
    setDescription(
      project.description ?? "",
    );
    setStatus(project.status);
    setProgress(String(project.progress));
    setStartDate(
      toDateInput(project.startDate),
    );
    setEndDate(
      toDateInput(project.endDate),
    );
    setLocation(project.location ?? "");
    setContractValue(
      project.contractValue != null
        ? String(project.contractValue)
        : "",
    );
    setOwnerName(project.ownerName ?? "");
    setConsultantName(
      project.consultantName ?? "",
    );
    setMainContractorName(
      project.mainContractorName ?? "",
    );
  }, [open, project]);

  async function handleSubmit() {
    try {
      setLoading(true);

      await updateProject(project.id, {
        name,
        code,
        description:
          description || undefined,
        status,
        progress: Number(progress),
        startDate: startDate
          ? new Date(
              startDate,
            ).toISOString()
          : undefined,
        endDate: endDate
          ? new Date(
              endDate,
            ).toISOString()
          : undefined,
        location: location || undefined,
        contractValue: contractValue
          ? Number(contractValue)
          : undefined,
        ownerName: ownerName || undefined,
        consultantName:
          consultantName || undefined,
        mainContractorName:
          mainContractorName ||
          undefined,
      });

      await queryClient.invalidateQueries({
        queryKey: ["project", project.id],
      });

      await queryClient.invalidateQueries({
        queryKey: [
          "project",
          project.id,
          "dashboard",
        ],
      });

      await queryClient.invalidateQueries({
        queryKey: ["projects"],
      });

      toast.success(
        "Project updated successfully",
      );

      setOpen(false);
    } catch {
      toast.error(
        "Failed to update project. Check the code is unique.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>

      <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            Edit Project
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label>Project Name</Label>

            <Input
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Project Code</Label>

              <Input
                value={code}
                onChange={(e) =>
                  setCode(e.target.value)
                }
              />
            </div>

            <div className="grid gap-2">
              <Label>Location</Label>

              <Input
                value={location}
                onChange={(e) =>
                  setLocation(
                    e.target.value,
                  )
                }
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Description</Label>

            <Textarea
              value={description}
              onChange={(e) =>
                setDescription(
                  e.target.value,
                )
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Status</Label>

              <Select
                value={status}
                onValueChange={(value) =>
                  setStatus(
                    value as ProjectStatus,
                  )
                }
              >
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  {STATUSES.map(
                    (item) => (
                      <SelectItem
                        key={item}
                        value={item}
                      >
                        {item.replace(
                          /_/g,
                          " ",
                        )}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>
                Progress ({progress}%)
              </Label>

              <Input
                type="number"
                min={0}
                max={100}
                value={progress}
                onChange={(e) =>
                  setProgress(
                    e.target.value,
                  )
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Start Date</Label>

              <Input
                type="date"
                value={startDate}
                onChange={(e) =>
                  setStartDate(
                    e.target.value,
                  )
                }
              />
            </div>

            <div className="grid gap-2">
              <Label>End Date</Label>

              <Input
                type="date"
                value={endDate}
                onChange={(e) =>
                  setEndDate(
                    e.target.value,
                  )
                }
              />
            </div>
          </div>

          <div className="border-t pt-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Commercial Details
            </p>

            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label>
                  Contract Value ($)
                </Label>

                <Input
                  type="number"
                  value={contractValue}
                  onChange={(e) =>
                    setContractValue(
                      e.target.value,
                    )
                  }
                />
              </div>

              <div className="grid gap-2">
                <Label>Owner</Label>

                <Input
                  value={ownerName}
                  onChange={(e) =>
                    setOwnerName(
                      e.target.value,
                    )
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>
                    Consultant
                  </Label>

                  <Input
                    value={
                      consultantName
                    }
                    onChange={(e) =>
                      setConsultantName(
                        e.target.value,
                      )
                    }
                  />
                </div>

                <div className="grid gap-2">
                  <Label>
                    Main Contractor
                  </Label>

                  <Input
                    value={
                      mainContractorName
                    }
                    onChange={(e) =>
                      setMainContractorName(
                        e.target.value,
                      )
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() =>
                setOpen(false)
              }
            >
              Cancel
            </Button>

            <Button
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading
                ? "Saving..."
                : "Save Changes"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
