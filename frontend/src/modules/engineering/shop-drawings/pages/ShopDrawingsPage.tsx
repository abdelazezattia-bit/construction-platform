"use client";

import {
  Plus,
  Search,
  Filter,
} from "lucide-react";

import { Button } from "@/shared/ui/button";

import { Input } from "@/shared/ui/input";

import {
  Card,
  CardContent,
} from "@/shared/ui/card";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

import DrawingTable from "../components/DrawingTable";

import CreateDrawingDialog from "../components/CreateDrawingDialog";

export default function ShopDrawingsPage() {
  return (
    <div className="content-spacing">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1>
            Shop Drawings
          </h1>

          <p className="text-muted-foreground">
            Manage engineering
            drawing submissions and
            consultant reviews
          </p>
        </div>

        <CreateDrawingDialog>
          <Button className="h-11 rounded-xl px-5">
            <Plus className="mr-2 h-4 w-4" />

            New Drawing
          </Button>
        </CreateDrawingDialog>
      </div>

      <Card className="dashboard-card">
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 lg:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                placeholder="Search drawings..."
                className="h-11 rounded-xl pl-10"
              />
            </div>

            <Select>
              <SelectTrigger className="h-11 w-full rounded-xl lg:w-[200px]">
                <SelectValue placeholder="Discipline" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">
                  All Disciplines
                </SelectItem>

                <SelectItem value="arch">
                  Architectural
                </SelectItem>

                <SelectItem value="struct">
                  Structural
                </SelectItem>

                <SelectItem value="mep">
                  MEP
                </SelectItem>
              </SelectContent>
            </Select>

            <Select>
              <SelectTrigger className="h-11 w-full rounded-xl lg:w-[220px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">
                  All Statuses
                </SelectItem>

                <SelectItem value="draft">
                  Draft
                </SelectItem>

                <SelectItem value="submitted">
                  Submitted
                </SelectItem>

                <SelectItem value="review">
                  Under Review
                </SelectItem>

                <SelectItem value="approved">
                  Approved
                </SelectItem>

                <SelectItem value="rejected">
                  Rejected
                </SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              className="h-11 rounded-xl"
            >
              <Filter className="mr-2 h-4 w-4" />

              Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      <DrawingTable />
    </div>
  );
}