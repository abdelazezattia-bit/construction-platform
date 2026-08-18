export const queryKeys = {
  projects: ["projects"],

  project: (id: string) => [
    "project",
    id,
  ],

  projectOverview: (id: string) => [
    "project",
    id,
    "overview",
  ],

  tasks: ["tasks"],

  notifications: [
    "notifications",
  ],

  users: ["users"],
};