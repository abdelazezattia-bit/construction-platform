"use client";

import Link from "next/link";

import {
  Eye,
  Download,
} from "lucide-react";

import {
  useParams,
} from "next/navigation";

import {
  Badge,
} from "@/shared/ui/badge";

import {
  Button,
} from "@/shared/ui/button";

import {
  Card,
  CardContent,
} from "@/shared/ui/card";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui/table";

import {
  useProjectDrawings,
} from "../hooks/useShopDrawings";

import { getApiOrigin } from "@/shared/utils";

import DrawingRowActions from "./DrawingRowActions";

export default function DrawingTable() {
  const params =
    useParams();

  const projectId =
    params.id as string;

  const {
    data: drawings = [],
    isLoading,
  } = useProjectDrawings(
    projectId,
  );

  if (isLoading) {
    return (
      <Card className="dashboard-card">
        <CardContent className="p-6">
          Loading drawings...
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="dashboard-card">
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                Drawing No.
              </TableHead>

              <TableHead>
                Title
              </TableHead>

              <TableHead>
                Discipline
              </TableHead>

              <TableHead>
                Revision
              </TableHead>

              <TableHead>
                Status
              </TableHead>

              <TableHead>
                Created
              </TableHead>

              <TableHead className="w-[120px]">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {drawings.map(
              (drawing) => (
                <TableRow
                  key={drawing.id}
                >
                  <TableCell className="font-medium">
                    {
                      drawing.drawingNumber
                    }
                  </TableCell>

                  <TableCell>
                    {
                      drawing.title
                    }
                  </TableCell>

                  <TableCell>
                    {
                      drawing.discipline
                    }
                  </TableCell>

                  <TableCell>
                    {drawing
                      .currentRevision
                      ?.revisionLabel ||
                      "-"}
                  </TableCell>

                  <TableCell>
                    <Badge>
                      {
                        drawing.currentStatus
                      }
                    </Badge>
                  </TableCell>

                  <TableCell>
                    {new Date(
                      drawing.createdAt,
                    ).toLocaleDateString()}
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/projects/${projectId}/engineering/shop-drawings/${drawing.id}`}
                      >
                        <Button
                          size="icon"
                          variant="ghost"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>

                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => {
                          const pdfFile =
                            drawing.currentRevision
                              ?.files?.[0];

                          if (!pdfFile)
                            return;

                          const pdfUrl =
                            `${getApiOrigin()}/${pdfFile.storageKey.replaceAll(
                              "\\",
                              "/",
                            )}`;

                          window.open(
                            pdfUrl,
                            "_blank",
                          );
                        }}
                      >
                        <Download className="h-4 w-4" />
                      </Button>

                      <DrawingRowActions
                        projectId={
                          projectId
                        }
                        drawingId={
                          drawing.id
                        }
                        revisionId={
                          drawing
                            .currentRevision
                            ?.id
                        }
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ),
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}