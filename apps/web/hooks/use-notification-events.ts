import { useSocketEvent } from "@/hooks/use-socket-event";
import { toast } from "sonner";

export interface NotificationPayload {
  id: string;
  event: string;
  title: string;
  message: string;
  tone: "info" | "success" | "warning" | "error";
  createdAt: number;
}

export const useNotificationEvents = () => {
  useSocketEvent("notification", (event) => {
    const { id, title, message, tone } = event as NotificationPayload;
    toast[tone](title, { id, description: message, duration: 8000 });
  });
};
