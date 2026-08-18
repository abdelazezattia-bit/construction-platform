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

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

import { suppliersService } from "../service";

import { Supplier, SupplierType } from "../types";

const CATEGORIES = [
  "ELECTRICAL",
  "MECHANICAL",
  "CIVIL",
  "ARCHITECTURAL",
  "STRUCTURAL",
  "PROCUREMENT",
  "CONTRACTS",
  "GENERAL",
];

const SUPPLIER_TYPE_LABELS: Record<
  SupplierType,
  string
> = {
  CONTRACTOR: "Contractor",
  SUPPLIER: "Supplier",
};

type Props = {
  children: React.ReactNode;
  supplier?: Supplier;
};

export default function SupplierFormDialog({
  children,
  supplier,
}: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>

      <DialogContent className="max-w-2xl rounded-2xl max-h-[90vh] overflow-y-auto">
        {/* Keying by `open` re-initializes the form's local state
            from `supplier` fresh every time the dialog opens,
            instead of syncing props into state via an effect. */}
        <SupplierForm
          key={String(open)}
          supplier={supplier}
          onClose={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function SupplierForm({
  supplier,
  onClose,
}: {
  supplier?: Supplier;
  onClose: () => void;
}) {
  const isEdit = !!supplier;

  const [loading, setLoading] =
    useState(false);

  const [name, setName] = useState(
    supplier?.name ?? "",
  );

  const [contactPerson, setContactPerson] =
    useState(supplier?.contactPerson ?? "");

  const [email, setEmail] = useState(
    supplier?.email ?? "",
  );

  const [phone, setPhone] = useState(
    supplier?.phone ?? "",
  );

  const [category, setCategory] = useState(
    supplier?.category ?? "",
  );

  const [supplierType, setSupplierType] =
    useState<string>(
      supplier?.supplierType ?? "",
    );

  const [specialization, setSpecialization] =
    useState(
      supplier?.specialization ?? "",
    );

  const [address, setAddress] = useState(
    supplier?.address ?? "",
  );

  const [
    commercialRegistrationNumber,
    setCommercialRegistrationNumber,
  ] = useState(
    supplier?.commercialRegistrationNumber ??
      "",
  );

  const [vatNumber, setVatNumber] = useState(
    supplier?.vatNumber ?? "",
  );

  const [nationalAddress, setNationalAddress] =
    useState(
      supplier?.nationalAddress ?? "",
    );

  const [iban, setIban] = useState(
    supplier?.iban ?? "",
  );

  const [notes, setNotes] = useState(
    supplier?.notes ?? "",
  );

  const [isActive, setIsActive] = useState(
    supplier?.isActive ?? true,
  );

  const queryClient = useQueryClient();

  async function handleSubmit() {
    if (!name.trim()) {
      toast.error("Supplier name is required");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        name,
        contactPerson:
          contactPerson || undefined,
        email: email || undefined,
        phone: phone || undefined,
        category: category || undefined,
        supplierType:
          supplierType || undefined,
        specialization:
          specialization || undefined,
        address: address || undefined,
        commercialRegistrationNumber:
          commercialRegistrationNumber ||
          undefined,
        vatNumber: vatNumber || undefined,
        nationalAddress:
          nationalAddress || undefined,
        iban: iban || undefined,
        notes: notes || undefined,
      };

      if (isEdit) {
        await suppliersService.updateSupplier(
          supplier.id,
          { ...payload, isActive },
        );
      } else {
        await suppliersService.createSupplier(
          payload,
        );
      }

      await queryClient.invalidateQueries({
        queryKey: ["suppliers"],
      });

      toast.success(
        isEdit
          ? "Supplier updated"
          : "Supplier added",
      );

      onClose();
    } catch {
      toast.error(
        isEdit
          ? "Failed to update supplier"
          : "Failed to add supplier",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {isEdit
            ? "Edit Supplier"
            : "New Supplier"}
        </DialogTitle>
      </DialogHeader>

      <div className="grid gap-4 py-2">
        <div className="grid gap-2">
          <Label>Company Name</Label>

          <Input
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
            placeholder="Gulf Building Materials Co."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label>Contact Person</Label>

            <Input
              value={contactPerson}
              onChange={(e) =>
                setContactPerson(
                  e.target.value,
                )
              }
            />
          </div>

          <div className="grid gap-2">
            <Label>Category</Label>

            <Select
              value={category || undefined}
              onValueChange={setCategory}
            >
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>

              <SelectContent>
                {CATEGORIES.map((item) => (
                  <SelectItem
                    key={item}
                    value={item}
                  >
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label>Email</Label>

            <Input
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
            />
          </div>

          <div className="grid gap-2">
            <Label>Phone</Label>

            <Input
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value)
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label>Type</Label>

            <Select
              value={
                supplierType || undefined
              }
              onValueChange={setSupplierType}
            >
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder="Contractor or Supplier" />
              </SelectTrigger>

              <SelectContent>
                {(
                  Object.keys(
                    SUPPLIER_TYPE_LABELS,
                  ) as SupplierType[]
                ).map((item) => (
                  <SelectItem
                    key={item}
                    value={item}
                  >
                    {
                      SUPPLIER_TYPE_LABELS[
                        item
                      ]
                    }
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label>Specialization</Label>

            <Input
              value={specialization}
              onChange={(e) =>
                setSpecialization(
                  e.target.value,
                )
              }
              placeholder="e.g. Rebar & steel supply"
            />
          </div>
        </div>

        <div className="grid gap-2">
          <Label>Address</Label>

          <Input
            value={address}
            onChange={(e) =>
              setAddress(e.target.value)
            }
          />
        </div>

        <div className="grid gap-2 rounded-xl border p-3">
          <Label className="text-xs uppercase tracking-wide text-muted-foreground">
            Vendor Documents Database
          </Label>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>
                Commercial Registration No.
              </Label>

              <Input
                value={
                  commercialRegistrationNumber
                }
                onChange={(e) =>
                  setCommercialRegistrationNumber(
                    e.target.value,
                  )
                }
              />
            </div>

            <div className="grid gap-2">
              <Label>VAT Number</Label>

              <Input
                value={vatNumber}
                onChange={(e) =>
                  setVatNumber(
                    e.target.value,
                  )
                }
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label>National Address</Label>

            <Textarea
              value={nationalAddress}
              onChange={(e) =>
                setNationalAddress(
                  e.target.value,
                )
              }
              className="min-h-[60px]"
            />
          </div>

          <div className="grid gap-2">
            <Label>IBAN</Label>

            <Input
              value={iban}
              onChange={(e) =>
                setIban(e.target.value)
              }
              placeholder="SA00 0000 0000 0000 0000 0000"
            />
          </div>

          {isEdit && (
            <p className="text-xs text-muted-foreground">
              Upload the certificate scans for
              these (commercial registration,
              VAT, national address, IBAN) from
              the documents icon on the
              supplier row.
            </p>
          )}
        </div>

        <div className="grid gap-2">
          <Label>Notes</Label>

          <Textarea
            value={notes}
            onChange={(e) =>
              setNotes(e.target.value)
            }
            className="min-h-[70px]"
          />
        </div>

        {isEdit && (
          <div className="grid gap-2">
            <Label>Status</Label>

            <Select
              value={
                isActive ? "active" : "inactive"
              }
              onValueChange={(value) =>
                setIsActive(value === "active")
              }
            >
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="active">
                  Active
                </SelectItem>

                <SelectItem value="inactive">
                  Inactive
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            variant="outline"
            onClick={onClose}
          >
            Cancel
          </Button>

          <Button
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading
              ? "Saving..."
              : isEdit
                ? "Save Changes"
                : "Add Supplier"}
          </Button>
        </div>
      </div>
    </>
  );
}
