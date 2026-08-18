"use client";

import { useState } from "react";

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

import { queryKeys } from "@/shared/react-query/query-keys";

import { createProject } from "../services/projects.service";

type Props = {
  children: React.ReactNode;
};

export default function CreateProjectDialog({
  children,
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [name, setName] = useState("");

  const [code, setCode] = useState("");

  const [description, setDescription] =
    useState("");

  const [startDate, setStartDate] =
    useState("");

  const [endDate, setEndDate] = useState("");

  const [location, setLocation] =
    useState("");

  const [contractValue, setContractValue] =
    useState("");

  const [ownerName, setOwnerName] =
    useState("");

  const [consultantName, setConsultantName] =
    useState("");

  const [
    mainContractorName,
    setMainContractorName,
  ] = useState("");

  const queryClient = useQueryClient();

  function resetForm() {
    setName("");
    setCode("");
    setDescription("");
    setStartDate("");
    setEndDate("");
    setLocation("");
    setContractValue("");
    setOwnerName("");
    setConsultantName("");
    setMainContractorName("");
  }

  async function handleSubmit() {
    if (!name || !code || !startDate) {
      toast.error(
        "Name, code and start date are required",
      );

      return;
    }

    try {
      setLoading(true);

      await createProject({
        name,
        code,
        description:
          description || undefined,
        startDate: new Date(
          startDate,
        ).toISOString(),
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
        queryKey: queryKeys.projects,
      });

      toast.success(
        "Project created successfully",
      );

      resetForm();

      setOpen(false);
    } catch {
      toast.error(
        "Failed to create project. Check the code is unique.",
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
            Create Project
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label>Project Name</Label>

            <Input
              placeholder="NEOM Tower Project"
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
                placeholder="NEOM-001"
                value={code}
                onChange={(e) =>
                  setCode(e.target.value)
                }
              />
            </div>

            <div className="grid gap-2">
              <Label>Location</Label>

              <Input
                placeholder="NEOM, Saudi Arabia"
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
              placeholder="Short project description..."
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
                  placeholder="50000000"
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
                  placeholder="Client / Owner name"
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
                ? "Creating..."
                : "Create Project"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
