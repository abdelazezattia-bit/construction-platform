import axiosInstance from "@/shared/lib/axios";

import {
  BoqSummary,
  BudgetSummary,
  CostClassification,
  FinancialReport,
  HeadOfficeCostCategory,
  IndirectCostCategory,
  Milestone,
  MilestoneStatus,
} from "../types/project-controls.types";

export const projectControlsService = {
  async getMilestones(projectId: string) {
    const response = await axiosInstance.get<
      Milestone[]
    >(
      `/projects/${projectId}/project-controls/milestones`,
    );

    return response.data;
  },

  async createMilestone(
    projectId: string,
    data: {
      title: string;
      description?: string;
      plannedDate: string;
    },
  ) {
    const response = await axiosInstance.post(
      `/projects/${projectId}/project-controls/milestones`,
      data,
    );

    return response.data;
  },

  async updateMilestoneStatus(
    projectId: string,
    id: string,
    status: MilestoneStatus,
    actualDate?: string,
  ) {
    const response =
      await axiosInstance.patch(
        `/projects/${projectId}/project-controls/milestones/${id}/status`,
        { status, actualDate },
      );

    return response.data;
  },

  async removeMilestone(
    projectId: string,
    id: string,
  ) {
    const response =
      await axiosInstance.delete(
        `/projects/${projectId}/project-controls/milestones/${id}`,
      );

    return response.data;
  },

  async removeBudgetLine(
    projectId: string,
    id: string,
  ) {
    const response =
      await axiosInstance.delete(
        `/projects/${projectId}/project-controls/budget-lines/${id}`,
      );

    return response.data;
  },

  async getBudgetLines(projectId: string) {
    const response =
      await axiosInstance.get<BudgetSummary>(
        `/projects/${projectId}/project-controls/budget-lines`,
      );

    return response.data;
  },

  async createBudgetLine(
    projectId: string,
    data: {
      costClassification: CostClassification;
      boqItemId?: string;
      indirectCategory?: IndirectCostCategory;
      headOfficeCategory?: HeadOfficeCostCategory;
      description: string;
      budgetedAmount: number;
      actualAmount?: number;
    },
  ) {
    const response = await axiosInstance.post(
      `/projects/${projectId}/project-controls/budget-lines`,
      data,
    );

    return response.data;
  },

  async importBudgetLines(
    projectId: string,
    file: File,
  ) {
    const formData = new FormData();
    formData.append("file", file);

    const response = await axiosInstance.post<{
      imported: number;
      skipped: number;
      detectedColumns: string[];
      skipReasons: string[];
    }>(
      `/projects/${projectId}/project-controls/budget-lines/import`,
      formData,
      {
        headers: {
          "Content-Type":
            "multipart/form-data",
        },
      },
    );

    return response.data;
  },

  async updateBudgetLine(
    projectId: string,
    id: string,
    data: Partial<{
      costClassification: CostClassification;
      boqItemId: string;
      indirectCategory: IndirectCostCategory;
      headOfficeCategory: HeadOfficeCostCategory;
      description: string;
      budgetedAmount: number;
      actualAmount: number;
    }>,
  ) {
    const response =
      await axiosInstance.patch(
        `/projects/${projectId}/project-controls/budget-lines/${id}`,
        data,
      );

    return response.data;
  },

  // ---- Bill of Quantities (BOQ) ----

  async getBoqItems(projectId: string) {
    const response =
      await axiosInstance.get<BoqSummary>(
        `/projects/${projectId}/project-controls/boq`,
      );

    return response.data;
  },

  async createBoqItem(
    projectId: string,
    data: {
      itemNumber?: string;
      location?: string;
      subLocation?: string;
      description: string;
      unit?: string;
      contractQuantity?: number;
      unitPrice?: number;
      category?: string;
      isSectionHeader?: boolean;
    },
  ) {
    const response = await axiosInstance.post(
      `/projects/${projectId}/project-controls/boq`,
      data,
    );

    return response.data;
  },

  async updateBoqItem(
    projectId: string,
    id: string,
    data: Partial<{
      itemNumber: string;
      location: string;
      subLocation: string;
      description: string;
      unit: string;
      contractQuantity: number;
      unitPrice: number;
      category: string;
      executedQuantity: number;
      isSectionHeader: boolean;
    }>,
  ) {
    const response =
      await axiosInstance.patch(
        `/projects/${projectId}/project-controls/boq/${id}`,
        data,
      );

    return response.data;
  },

  async removeBoqItem(
    projectId: string,
    id: string,
  ) {
    const response =
      await axiosInstance.delete(
        `/projects/${projectId}/project-controls/boq/${id}`,
      );

    return response.data;
  },

  async importBoq(
    projectId: string,
    file: File,
  ) {
    const formData = new FormData();
    formData.append("file", file);

    const response = await axiosInstance.post<{
      imported: number;
      skipped: number;
      detectedColumns: string[];
      skipReasons: string[];
    }>(
      `/projects/${projectId}/project-controls/boq/import`,
      formData,
      {
        headers: {
          "Content-Type":
            "multipart/form-data",
        },
      },
    );

    return response.data;
  },

  // ---- Financial Report ----

  async getFinancialReport(
    projectId: string,
  ) {
    const response =
      await axiosInstance.get<FinancialReport>(
        `/projects/${projectId}/project-controls/financial-report`,
      );

    return response.data;
  },
};
