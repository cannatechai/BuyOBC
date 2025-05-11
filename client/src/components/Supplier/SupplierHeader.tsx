import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/context/NotificationContext";
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger,
  SheetClose
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";

export default function SupplierHeader() {
  const { user } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  
  return (
    <header className="bg-primary text-white px-4 py-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-heading font-bold text-xl">Supplier Dashboard</h1>
          <p className="text-white/80 text-sm">{user?.businessName || "Business Name"}</p>
        </div>
        <div className="flex items-center space-x-3">
          <Sheet>
            <SheetTrigger asChild>
              <button className="relative">
                <span className="material-icons">notifications</span>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-destructive text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:max-w-md">
              <SheetHeader>
                <SheetTitle>Notifications</SheetTitle>
                {notifications.length > 0 && (
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => markAllAsRead()}
                  >
                    Mark all as read
                  </Button>
                )}
              </SheetHeader>
              <Separator className="my-4" />
              {notifications.length === 0 ? (
                <div className="py-4 text-center text-muted-foreground">
                  No notifications
                </div>
              ) : (
                <ScrollArea className="h-[calc(100vh-10rem)]">
                  <div className="space-y-4 pr-4">
                    {notifications.map((notification) => (
                      <div 
                        key={notification.id} 
                        className={`p-3 rounded-lg ${notification.read ? 'bg-neutral-100' : 'bg-primary/5 border-l-4 border-primary'}`}
                        onClick={() => markAsRead(notification.id)}
                      >
                        <div className="flex justify-between items-start">
                          <h3 className="font-medium text-sm">{notification.title}</h3>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(notification.date, { addSuffix: true })}
                          </span>
                        </div>
                        <p className="text-sm mt-1">{notification.message}</p>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </SheetContent>
          </Sheet>
          
          <button className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center">
            <span className="material-icons">person</span>
          </button>
        </div>
      </div>
    </header>
  );
}
