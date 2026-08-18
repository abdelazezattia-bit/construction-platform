"use client";

import { Download, FileText, FileUp } from "lucide-react";

import { Badge } from "@/shared/ui/badge";

import { Button } from "@/shared/ui/button";

import { Card, CardContent } from "@/shared/ui/card";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui/table";

import LoadingState from "@/shared/ui-states/LoadingState";

import EmptyState from "@/shared/ui-states/EmptyState";

import { formatDate, getApiOrigin } from "@/shared/utils";

import { useProjectDocuments } from "../hooks/useContractDocuments";

import NewVersionDialog from "./NewVersionDialog";

type Props = {
  projectId: string;
};

function downloadUrl(filePath: string) {
  return `${getApiOrigin()}/${filePath.replaceAll("\\", "/")}`;
}

export default function DocumentTable({
  projectId,
}: Props) {
  const {
    data: documents = [],
    isLoading,
  } = useProjectDocuments(projectId);

  if (isLoading) {
    return <LoadingState />;
  }

  if (!documents.length) {
    return (
      <EmptyState
        title="No Documents Yet"
        description="Upload contracts, shop drawings, submittals and reports for this project."
      />
    );
  }

  return (
    <Card className="dashboard-card">
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Version</TableHead>
              <TableHead>Uploaded By</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="w-[110px]">
                File
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {documents.map((doc) => (
              <TableRow key={doc.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    {doc.title}
                  </div>
                </TableCell>

                <TableCell>
                  <Badge variant="secondary">
                    {doc.type.replace(
                      /_/g,
                      " ",
                    )}
                  </Badge>
                </TableCell>

                <TableCell>
                  {doc.category ?? "-"}
                </TableCell>

                <TableCell>
                  v{doc.version}
                </TableCell>

                <TableCell>
                  {doc.createdBy?.fullName ??
                    "-"}
                </TableCell>

                <TableCell>
                  {formatDate(doc.createdAt)}
                </TableCell>

                <TableCell>
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      title="Download"
                      onClick={() =>
                        window.open(
                          downloadUrl(
                            doc.filePath,
                          ),
                          "_blank",
                        )
                      }
                    >
                      <Download className="h-4 w-4" />
                    </Button>

                    <NewVersionDialog
                      projectId={
                        projectId
                      }
                      document={doc}
                    >
                      <Button
                        size="icon"
                        variant="ghost"
                        title="Upload new version"
                      >
                        <FileUp className="h-4 w-4" />
                      </Button>
                    </NewVersionDialog>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
