import axiosInstance from "@/shared/lib/axios";

import {
  Task,
  TaskAttachment,
  TaskComment,
  TaskDepartment,
  TaskPriority,
  TaskStatus,
} from "../types/tasks.types";

export const tasksService = {
  async getMyTasks() {
    const response = await axiosInstance.get<
      Task[]
    >("/tasks/my-tasks");

    return response.data;
  },

  async getProjectTasks(projectId: string) {
    const response = await axiosInstance.get<
      Task[]
    >(`/projects/${projectId}/tasks`);

    return response.data;
  },

  async createTask(
    projectId: string,
    data: {
      title: string;
      description?: string;
      priority?: TaskPriority;
      department?: TaskDepartment;
      startDate?: string;
      dueDate?: string;
      assignedToId?: string;
    },
  ) {
    const response = await axiosInstance.post<
      Task
    >(
      `/projects/${projectId}/tasks`,
      data,
    );

    return response.data;
  },

  async updateStatus(
    taskId: string,
    status: TaskStatus,
  ) {
    const response =
      await axiosInstance.patch<Task>(
        `/tasks/${taskId}/status`,
        { status },
      );

    return response.data;
  },

  async getComments(taskId: string) {
    const response = await axiosInstance.get<
      TaskComment[]
    >(`/tasks/${taskId}/comments`);

    return response.data;
  },

  async addComment(
    taskId: string,
    content: string,
  ) {
    const response =
      await axiosInstance.post<TaskComment>(
        `/tasks/${taskId}/comments`,
        { content },
      );

    return response.data;
  },

  async getAttachments(taskId: string) {
    const response = await axiosInstance.get<
      TaskAttachment[]
    >(`/tasks/${taskId}/attachments`);

    return response.data;
  },

  async uploadAttachment(
    taskId: string,
    file: File,
  ) {
    const formData = new FormData();
    formData.append("file", file);

    const response =
      await axiosInstance.post<TaskAttachment>(
        `/tasks/${taskId}/attachments`,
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
};
