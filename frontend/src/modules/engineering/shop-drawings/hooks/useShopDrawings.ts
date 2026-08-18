"use client";

import {
  useQuery,
} from "@tanstack/react-query";

import {
  shopDrawingsService,
} from "../services/shop-drawings.service";

export function useProjectDrawings(
  projectId: string,
) {
  return useQuery({
    queryKey: [
      "shop-drawings",
      projectId,
    ],

    queryFn: () =>
      shopDrawingsService.getProjectDrawings(
        projectId,
      ),

    enabled: !!projectId,
  });
}

export function useDrawing(
  projectId: string,
  drawingId: string,
) {
  return useQuery({
    queryKey: [
      "shop-drawing",
      projectId,
      drawingId,
    ],

    queryFn: () =>
      shopDrawingsService.getDrawingById(
        projectId,
        drawingId,
      ),

    enabled:
      !!projectId &&
      !!drawingId,
  });
}