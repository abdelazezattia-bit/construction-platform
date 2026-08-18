import axiosInstance from "@/shared/lib/axios";

import {
  RevisionFile,
  ShopDrawing,
} from "../types/shop-drawings.types";

export const shopDrawingsService = {
  async getProjectDrawings(
    projectId: string,
  ) {
    const response =
      await axiosInstance.get<
        ShopDrawing[]
      >(
        `/projects/${projectId}/engineering/shop-drawings`,
      );

    return response.data;
  },

  async getDrawingById(
    projectId: string,
    drawingId: string,
  ) {
    const response =
      await axiosInstance.get<ShopDrawing>(
        `/projects/${projectId}/engineering/shop-drawings/${drawingId}`,
      );

    return response.data;
  },

  async createDrawing(
    projectId: string,
    data: {
      drawingNumber: string;
      title: string;
      discipline: string;
      description?: string;
    },
  ) {
    const response =
      await axiosInstance.post(
        `/projects/${projectId}/engineering/shop-drawings`,
        data,
      );

    return response.data;
  },

  async createRevision(
    projectId: string,
    drawingId: string,
    revisionLabel: string,
  ) {
    const response =
      await axiosInstance.post(
        `/projects/${projectId}/engineering/shop-drawings/${drawingId}/revisions`,
        {
          revisionLabel,
        },
      );

    return response.data;
  },

  async getRevisionFiles(
    projectId: string,
    revisionId: string,
  ) {
    const response =
      await axiosInstance.get<
        RevisionFile[]
      >(
        `/projects/${projectId}/engineering/shop-drawings/revisions/${revisionId}/files`,
      );

    return response.data;
  },

  async uploadRevisionFile(
    projectId: string,
    revisionId: string,
    file: File,
    purpose: string = "SUBMITTED",
  ) {
    const formData =
      new FormData();

    formData.append(
      "file",
      file,
    );

    formData.append(
      "type",
      "PDF",
    );

    formData.append(
      "purpose",
      purpose,
    );

    const response =
      await axiosInstance.post(
        `/projects/${projectId}/engineering/shop-drawings/revisions/${revisionId}/files`,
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
  async addComment(
  projectId: string,
  drawingId: string,
  data: {
    revisionId: string;
    content: string;
    isInternal?: boolean;
  },
) {
  const response =
    await axiosInstance.post(
      `/projects/${projectId}/engineering/shop-drawings/${drawingId}/comments`,
      data,
    );

  return response.data;
},
async submitRevision(
  projectId: string,
  drawingId: string,
  revisionId: string,
) {
  const response =
    await axiosInstance.post(
      `/projects/${projectId}/engineering/shop-drawings/${drawingId}/revisions/submit`,
      {
        revisionId,
      },
    );

  return response.data;
},
async markApproved(
  projectId: string,
  drawingId: string,
  revisionId: string,
) {
  const response =
    await axiosInstance.post(
      `/projects/${projectId}/engineering/shop-drawings/${drawingId}/approve`,
      {
        revisionId,
      },
    );

  return response.data;
},

async markRejected(
  projectId: string,
  drawingId: string,
  revisionId: string,
) {
  const response =
    await axiosInstance.post(
      `/projects/${projectId}/engineering/shop-drawings/${drawingId}/reject`,
      {
        revisionId,
      },
    );

  return response.data;
},
async approveRevision(
  projectId: string,
  drawingId: string,
  revisionId: string,
) {
  const response =
    await axiosInstance.post(
      `/projects/${projectId}/engineering/shop-drawings/${drawingId}/approve`,
      {
        revisionId,
      },
    );

  return response.data;
},

async rejectRevision(
  projectId: string,
  drawingId: string,
  revisionId: string,
) {
  const response =
    await axiosInstance.post(
      `/projects/${projectId}/engineering/shop-drawings/${drawingId}/reject`,
      {
        revisionId,
      },
    );

  return response.data;
},
};