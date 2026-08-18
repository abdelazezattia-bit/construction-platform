import axiosInstance from "@/shared/lib/axios";

import {
  ChecklistStatus,
  InspectionPoint,
  InspectionRequest,
  InspectionTestPlan,
  ItpStatus,
  MIRStatus,
  NcrSeverity,
  NcrStatus,
  NonConformanceReport,
  PunchItemPriority,
  PunchItemStatus,
  PunchListItem,
  QaqcRegisterEntry,
  QualityChecklist,
  WIRStatus,
} from "../types/qaqc.types";

export const qaqcService = {
  async getMirs(projectId: string) {
    const response = await axiosInstance.get<
      InspectionRequest[]
    >(`/projects/${projectId}/qaqc/mir`);

    return response.data;
  },

  async createMir(
    projectId: string,
    data: {
      title: string;
      description?: string;
      discipline?: string;
      scheduledDate?: string;
    },
  ) {
    const response = await axiosInstance.post(
      `/projects/${projectId}/qaqc/mir`,
      data,
    );

    return response.data;
  },

  async updateMirStatus(
    projectId: string,
    id: string,
    status: MIRStatus,
    remarks?: string,
  ) {
    const response =
      await axiosInstance.patch(
        `/projects/${projectId}/qaqc/mir/${id}/status`,
        { status, remarks },
      );

    return response.data;
  },

  async getWirs(projectId: string) {
    const response = await axiosInstance.get<
      InspectionRequest[]
    >(`/projects/${projectId}/qaqc/wir`);

    return response.data;
  },

  async createWir(
    projectId: string,
    data: {
      title: string;
      description?: string;
      discipline?: string;
      scheduledDate?: string;
    },
  ) {
    const response = await axiosInstance.post(
      `/projects/${projectId}/qaqc/wir`,
      data,
    );

    return response.data;
  },

  async updateWirStatus(
    projectId: string,
    id: string,
    status: WIRStatus,
    remarks?: string,
  ) {
    const response =
      await axiosInstance.patch(
        `/projects/${projectId}/qaqc/wir/${id}/status`,
        { status, remarks },
      );

    return response.data;
  },

  // ---- Inspection Test Plans (ITP) ----

  async getItps(projectId: string) {
    const response = await axiosInstance.get<
      InspectionTestPlan[]
    >(`/projects/${projectId}/qaqc/itp`);

    return response.data;
  },

  async createItp(
    projectId: string,
    data: {
      title: string;
      description?: string;
      discipline?: string;
      items: InspectionPoint[];
    },
  ) {
    const response = await axiosInstance.post(
      `/projects/${projectId}/qaqc/itp`,
      data,
    );

    return response.data;
  },

  async updateItp(
    projectId: string,
    id: string,
    data: Partial<{
      title: string;
      description: string;
      discipline: string;
      status: ItpStatus;
      items: InspectionPoint[];
    }>,
  ) {
    const response = await axiosInstance.patch(
      `/projects/${projectId}/qaqc/itp/${id}`,
      data,
    );

    return response.data;
  },

  // ---- Non-Conformance Reports (NCR) ----

  async getNcrs(projectId: string) {
    const response = await axiosInstance.get<
      NonConformanceReport[]
    >(`/projects/${projectId}/qaqc/ncr`);

    return response.data;
  },

  async createNcr(
    projectId: string,
    data: {
      title: string;
      description: string;
      location?: string;
      discipline?: string;
      severity?: NcrSeverity;
      assignedToId?: string;
      targetCloseDate?: string;
    },
  ) {
    const response = await axiosInstance.post(
      `/projects/${projectId}/qaqc/ncr`,
      data,
    );

    return response.data;
  },

  async updateNcr(
    projectId: string,
    id: string,
    data: Partial<{
      status: NcrStatus;
      correctiveAction: string;
      assignedToId: string;
      targetCloseDate: string;
    }>,
  ) {
    const response = await axiosInstance.patch(
      `/projects/${projectId}/qaqc/ncr/${id}`,
      data,
    );

    return response.data;
  },

  // ---- Punch List / Snag Items ----

  async getPunchItems(projectId: string) {
    const response = await axiosInstance.get<
      PunchListItem[]
    >(`/projects/${projectId}/qaqc/punch-list`);

    return response.data;
  },

  async createPunchItem(
    projectId: string,
    data: {
      title: string;
      description?: string;
      location?: string;
      priority?: PunchItemPriority;
      assignedToId?: string;
      dueDate?: string;
    },
  ) {
    const response = await axiosInstance.post(
      `/projects/${projectId}/qaqc/punch-list`,
      data,
    );

    return response.data;
  },

  async updatePunchItem(
    projectId: string,
    id: string,
    data: Partial<{
      status: PunchItemStatus;
      assignedToId: string;
      dueDate: string;
    }>,
  ) {
    const response = await axiosInstance.patch(
      `/projects/${projectId}/qaqc/punch-list/${id}`,
      data,
    );

    return response.data;
  },

  // ---- Quality Checklists ----

  async getChecklists(projectId: string) {
    const response = await axiosInstance.get<
      QualityChecklist[]
    >(`/projects/${projectId}/qaqc/checklists`);

    return response.data;
  },

  async createChecklist(
    projectId: string,
    data: {
      title: string;
      discipline?: string;
      wirId?: string;
      items: {
        sequence: number;
        description: string;
      }[];
    },
  ) {
    const response = await axiosInstance.post(
      `/projects/${projectId}/qaqc/checklists`,
      data,
    );

    return response.data;
  },

  async updateChecklist(
    projectId: string,
    id: string,
    data: Partial<{
      status: ChecklistStatus;
      items: {
        sequence: number;
        description: string;
        result: string;
        remarks?: string;
      }[];
    }>,
  ) {
    const response = await axiosInstance.patch(
      `/projects/${projectId}/qaqc/checklists/${id}`,
      data,
    );

    return response.data;
  },

  // ---- QA/QC Register ----

  async getRegister(projectId: string) {
    const response = await axiosInstance.get<
      QaqcRegisterEntry[]
    >(`/projects/${projectId}/qaqc/register`);

    return response.data;
  },
};
