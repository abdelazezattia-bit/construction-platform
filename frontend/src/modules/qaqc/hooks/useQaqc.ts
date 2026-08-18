"use client";

import { useQuery } from "@tanstack/react-query";

import { qaqcService } from "../services/qaqc.service";

export function useMirs(projectId: string) {
  return useQuery({
    queryKey: ["qaqc", "mir", projectId],

    queryFn: () =>
      qaqcService.getMirs(projectId),

    enabled: !!projectId,
  });
}

export function useWirs(projectId: string) {
  return useQuery({
    queryKey: ["qaqc", "wir", projectId],

    queryFn: () =>
      qaqcService.getWirs(projectId),

    enabled: !!projectId,
  });
}

export function useItps(projectId: string) {
  return useQuery({
    queryKey: ["qaqc", "itp", projectId],

    queryFn: () =>
      qaqcService.getItps(projectId),

    enabled: !!projectId,
  });
}

export function useNcrs(projectId: string) {
  return useQuery({
    queryKey: ["qaqc", "ncr", projectId],

    queryFn: () =>
      qaqcService.getNcrs(projectId),

    enabled: !!projectId,
  });
}

export function usePunchItems(
  projectId: string,
) {
  return useQuery({
    queryKey: [
      "qaqc",
      "punch-list",
      projectId,
    ],

    queryFn: () =>
      qaqcService.getPunchItems(projectId),

    enabled: !!projectId,
  });
}

export function useChecklists(
  projectId: string,
) {
  return useQuery({
    queryKey: [
      "qaqc",
      "checklists",
      projectId,
    ],

    queryFn: () =>
      qaqcService.getChecklists(projectId),

    enabled: !!projectId,
  });
}

export function useQaqcRegister(
  projectId: string,
) {
  return useQuery({
    queryKey: [
      "qaqc",
      "register",
      projectId,
    ],

    queryFn: () =>
      qaqcService.getRegister(projectId),

    enabled: !!projectId,
  });
}
