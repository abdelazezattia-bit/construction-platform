"use client";

import { useQuery } from "@tanstack/react-query";

import {
  procurementService,
  suppliersService,
} from "./service";

export function useSuppliers(
  includeInactive = false,
) {
  return useQuery({
    queryKey: ["suppliers", includeInactive],

    queryFn: () =>
      suppliersService.getSuppliers(
        includeInactive,
      ),
  });
}

export function useProcurementRequests(
  projectId: string,
) {
  return useQuery({
    queryKey: [
      "procurement-requests",
      projectId,
    ],

    queryFn: () =>
      procurementService.getRequests(projectId),

    enabled: !!projectId,
  });
}

export function useProcurementRequestDetail(
  projectId: string,
  requestId: string,
) {
  return useQuery({
    queryKey: [
      "procurement-request",
      projectId,
      requestId,
    ],

    queryFn: () =>
      procurementService.getRequestDetail(
        projectId,
        requestId,
      ),

    enabled: !!projectId && !!requestId,
  });
}

export function useQuotations(
  projectId: string,
) {
  return useQuery({
    queryKey: ["quotations", projectId],

    queryFn: () =>
      procurementService.getQuotations(
        projectId,
      ),

    enabled: !!projectId,
  });
}

export function usePurchaseOrders(
  projectId: string,
) {
  return useQuery({
    queryKey: ["purchase-orders", projectId],

    queryFn: () =>
      procurementService.getPurchaseOrders(
        projectId,
      ),

    enabled: !!projectId,
  });
}

export function useProcurementRegister(
  projectId: string,
) {
  return useQuery({
    queryKey: [
      "procurement-register",
      projectId,
    ],

    queryFn: () =>
      procurementService.getProcurementRegister(
        projectId,
      ),

    enabled: !!projectId,
  });
}
