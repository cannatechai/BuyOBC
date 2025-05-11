import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

interface Notification {
  id: number;
  title: string;
  message: string;
  date: Date;
  read: boolean;
  type: "promo" | "order" | "system";
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: number) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
  addNotification: (notification: Omit<Notification, "id" | "date" | "read">) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const { toast } = useToast();

  // Calculate unread count
  const unreadCount = notifications.filter(notification => !notification.read).length;

  // Initialize with demo notifications
  useEffect(() => {
    setNotifications([
      {
        id: 1,
        title: "Weekend Special",
        message: "Get 20% off all edibles this weekend!",
        date: new Date(Date.now() - 1000 * 60 * 60), // 1 hour ago
        read: false,
        type: "promo"
      },
      {
        id: 2,
        title: "Order Delivered",
        message: "Your order #35864 has been delivered successfully.",
        date: new Date(Date.now() - 1000 * 60 * 60 * 3), // 3 hours ago
        read: false,
        type: "order"
      },
      {
        id: 3,
        title: "New Products",
        message: "Check out our new premium strains just added!",
        date: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
        read: false,
        type: "system"
      }
    ]);
  }, []);

  const markAsRead = (id: number) => {
    setNotifications(prevNotifications =>
      prevNotifications.map(notification =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prevNotifications =>
      prevNotifications.map(notification => ({
        ...notification,
        read: true
      }))
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const addNotification = (notification: Omit<Notification, "id" | "date" | "read">) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now(),
      date: new Date(),
      read: false
    };
    
    setNotifications(prevNotifications => [newNotification, ...prevNotifications]);
    
    toast({
      title: notification.title,
      description: notification.message,
    });
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        clearNotifications,
        addNotification
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return context;
}
