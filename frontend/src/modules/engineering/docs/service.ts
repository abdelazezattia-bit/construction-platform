import axiosInstance from "@/shared/lib/axios";

import {
  DocumentRegisterEntry,
  EngineeringDoc,
  Rfi,
  SubmissionPackage,
  WorkflowStatus,
} from "./types";

const base = (projectId: string) =>
  `/projects/${projectId}/engineering`;

export const engineeringDocsService = {
  // ---- Master Document Register ----
  async getDocumentRegister(
    projectId: string,
  ) {
    const res = await axiosInstance.get<
      DocumentRegisterEntry[]
    >(
      `${base(projectId)}/document-register`,
    );

    return res.data;
  },

  // ---- RFIs ----
  async getRfis(projectId: string) {
    const res = await axiosInstance.get<
      Rfi[]
    >(`${base(projectId)}/rfi`);

    return res.data;
  },

  async createRfi(
    projectId: string,
    data: {
      subject: string;
      question: string;
      priority?: string;
      dueDate?: string;
      file?: File;
    },
  ) {
    const formData = new FormData();
    formData.append("subject", data.subject);
    formData.append(
      "question",
      data.question,
    );

    if (data.priority) {
      formData.append(
        "priority",
        data.priority,
      );
    }

    if (data.dueDate) {
      formData.append(
        "dueDate",
        data.dueDate,
      );
    }

    if (data.file) {
      formData.append("file", data.file);
    }

    const res = await axiosInstance.post(
      `${base(projectId)}/rfi`,
      formData,
      {
        headers: {
          "Content-Type":
            "multipart/form-data",
        },
      },
    );

    return res.data;
  },

  async answerRfi(
    projectId: string,
    id: string,
    answer: string,
  ) {
    const res = await axiosInstance.patch(
      `${base(projectId)}/rfi/${id}/answer`,
      { answer },
    );

    return res.data;
  },

  async closeRfi(
    projectId: string,
    id: string,
  ) {
    const res = await axiosInstance.patch(
      `${base(projectId)}/rfi/${id}/close`,
    );

    return res.data;
  },

  // ---- Method Statements ----
  async getMethodStatements(
    projectId: string,
  ) {
    const res = await axiosInstance.get<
      EngineeringDoc[]
    >(
      `${base(projectId)}/method-statements`,
    );

    return res.data;
  },

  async createMethodStatement(
    projectId: string,
    data: {
      title: string;
      description?: string;
      file?: File;
    },
  ) {
    const formData = new FormData();
    formData.append("title", data.title);

    if (data.description) {
      formData.append(
        "description",
        data.description,
      );
    }

    if (data.file) {
      formData.append("file", data.file);
    }

    const res = await axiosInstance.post(
      `${base(projectId)}/method-statements`,
      formData,
      {
        headers: {
          "Content-Type":
            "multipart/form-data",
        },
      },
    );

    return res.data;
  },

  async updateMethodStatementStatus(
    projectId: string,
    id: string,
    status: WorkflowStatus,
    remarks?: string,
  ) {
    const res = await axiosInstance.patch(
      `${base(projectId)}/method-statements/${id}/status`,
      { status, remarks },
    );

    return res.data;
  },

  // ---- Design Calculations ----
  async getDesignCalculations(
    projectId: string,
  ) {
    const res = await axiosInstance.get<
      EngineeringDoc[]
    >(
      `${base(projectId)}/design-calculations`,
    );

    return res.data;
  },

  async createDesignCalculation(
    projectId: string,
    data: {
      title: string;
      description?: string;
      discipline?: string;
      file?: File;
    },
  ) {
    const formData = new FormData();
    formData.append("title", data.title);

    if (data.description) {
      formData.append(
        "description",
        data.description,
      );
    }

    if (data.discipline) {
      formData.append(
        "discipline",
        data.discipline,
      );
    }

    if (data.file) {
      formData.append("file", data.file);
    }

    const res = await axiosInstance.post(
      `${base(projectId)}/design-calculations`,
      formData,
      {
        headers: {
          "Content-Type":
            "multipart/form-data",
        },
      },
    );

    return res.data;
  },

  async updateDesignCalculationStatus(
    projectId: string,
    id: string,
    status: WorkflowStatus,
    remarks?: string,
  ) {
    const res = await axiosInstance.patch(
      `${base(projectId)}/design-calculations/${id}/status`,
      { status, remarks },
    );

    return res.data;
  },

  // ---- Material Submittals ----
  async getMaterialSubmittals(
    projectId: string,
  ) {
    const res = await axiosInstance.get<
      EngineeringDoc[]
    >(
      `${base(projectId)}/material-submittals`,
    );

    return res.data;
  },

  async createMaterialSubmittal(
    projectId: string,
    data: {
      title: string;
      description?: string;
      manufacturer?: string;
      file?: File;
    },
  ) {
    const formData = new FormData();
    formData.append("title", data.title);

    if (data.description) {
      formData.append(
        "description",
        data.description,
      );
    }

    if (data.manufacturer) {
      formData.append(
        "manufacturer",
        data.manufacturer,
      );
    }

    if (data.file) {
      formData.append("file", data.file);
    }

    const res = await axiosInstance.post(
      `${base(projectId)}/material-submittals`,
      formData,
      {
        headers: {
          "Content-Type":
            "multipart/form-data",
        },
      },
    );

    return res.data;
  },

  async updateMaterialSubmittalStatus(
    projectId: string,
    id: string,
    status: WorkflowStatus,
    remarks?: string,
  ) {
    const res = await axiosInstance.patch(
      `${base(projectId)}/material-submittals/${id}/status`,
      { status, remarks },
    );

    return res.data;
  },

  // ---- Submission Packages ----
  async getSubmissionPackages(
    projectId: string,
  ) {
    const res = await axiosInstance.get<
      SubmissionPackage[]
    >(
      `${base(projectId)}/submission-packages`,
    );

    return res.data;
  },

  async createSubmissionPackage(
    projectId: string,
    title?: string,
  ) {
    const res = await axiosInstance.post(
      `${base(projectId)}/submission-packages`,
      { title },
    );

    return res.data;
  },

  async addRevisionToPackage(
    projectId: string,
    packageId: string,
    revisionId: string,
  ) {
    const res = await axiosInstance.patch(
      `${base(projectId)}/submission-packages/${packageId}/revisions/${revisionId}`,
    );

    return res.data;
  },

  async submitPackage(
    projectId: string,
    id: string,
  ) {
    const res = await axiosInstance.patch(
      `${base(projectId)}/submission-packages/${id}/submit`,
    );

    return res.data;
  },
};
