import { api } from "@/shared/services/api";

import {
  Project,
  ProjectMember,
  ProjectOverview,
  ProjectRole,
  ProjectStatus,
} from "../types/projects.types";

export async function getProjects(): Promise<
  Project[]
> {
  const response =
    await api.get("/projects");

  if (
    Array.isArray(response.data)
  ) {
    return response.data;
  }

  if (
    Array.isArray(
      response.data?.data,
    )
  ) {
    return response.data.data;
  }

  return [];
}

export async function getProject(
  id: string,
): Promise<Project> {
  const response = await api.get(
    `/projects/${id}`,
  );

  return response.data;
}

export async function createProject(data: {
  name: string;
  code: string;
  description?: string;
  startDate: string;
  endDate?: string;
  contractValue?: number;
  location?: string;
  ownerName?: string;
  consultantName?: string;
  mainContractorName?: string;
}): Promise<Project> {
  const response = await api.post(
    "/projects",
    data,
  );

  return response.data;
}

export async function updateProject(
  id: string,
  data: {
    name?: string;
    code?: string;
    description?: string;
    status?: ProjectStatus;
    progress?: number;
    startDate?: string;
    endDate?: string;
    contractValue?: number;
    location?: string;
    ownerName?: string;
    consultantName?: string;
    mainContractorName?: string;
  },
): Promise<Project> {
  const response = await api.patch(
    `/projects/${id}`,
    data,
  );

  return response.data;
}

export async function updateProjectMemberRole(
  projectId: string,
  userId: string,
  projectRole: ProjectRole,
): Promise<ProjectMember> {
  const response = await api.patch(
    `/projects/${projectId}/members/${userId}`,
    { projectRole },
  );

  return response.data;
}

export async function removeProjectMember(
  projectId: string,
  userId: string,
) {
  const response = await api.delete(
    `/projects/${projectId}/members/${userId}`,
  );

  return response.data;
}

export async function getProjectMembers(
  projectId: string,
): Promise<ProjectMember[]> {
  const response = await api.get(
    `/projects/${projectId}/members`,
  );

  return response.data;
}

export async function addProjectMember(
  projectId: string,
  data: {
    userId: string;
    projectRole: ProjectRole;
  },
): Promise<ProjectMember> {
  const response = await api.post(
    `/projects/${projectId}/members`,
    data,
  );

  return response.data;
}

export async function getProjectOverview(
  id: string,
): Promise<ProjectOverview> {
  const response = await api.get(
    `/projects/${id}/dashboard`,
  );

  return response.data;
}
