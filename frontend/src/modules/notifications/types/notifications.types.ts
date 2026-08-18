export interface AppNotification {
  id: string;

  type: string;

  title: string;

  message: string;

  isRead: boolean;

  userId: string;

  createdAt: string;
}
