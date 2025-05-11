import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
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

export default function Header() {
  const { user } = useAuth();
  const { itemCount, items, removeItem, totalPrice } = useCart();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  
  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
  };
  
  return (
    <header className="sticky top-0 z-10 bg-white shadow-sm px-4 py-3 flex justify-between items-center">
      <div className="flex items-center">
        <span className="material-icons text-primary mr-2">location_on</span>
        <div>
          <p className="text-xs text-neutral-dark/70">Delivering to</p>
          <p className="text-sm font-medium">{user?.location || 'Set location'}</p>
        </div>
      </div>
      
      <div className="flex items-center space-x-4">
        {/* Notifications */}
        <Sheet open={showNotifications} onOpenChange={setShowNotifications}>
          <SheetTrigger asChild>
            <button className="relative" onClick={toggleNotifications}>
              <span className="material-icons text-neutral-dark">notifications</span>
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
        
        {/* Cart */}
        <Sheet>
          <SheetTrigger asChild>
            <button className="relative">
              <span className="material-icons text-neutral-dark">shopping_cart</span>
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>
          </SheetTrigger>
          <SheetContent side="right" className="w-full sm:max-w-md">
            <SheetHeader>
              <SheetTitle>Your Cart</SheetTitle>
            </SheetHeader>
            <Separator className="my-4" />
            
            {items.length === 0 ? (
              <div className="py-4 text-center text-muted-foreground">
                Your cart is empty
              </div>
            ) : (
              <div className="flex flex-col h-full">
                <ScrollArea className="flex-1 pr-4">
                  <div className="space-y-4">
                    {items.map((item) => (
                      <div key={item.id} className="flex items-center space-x-3 bg-neutral-100 p-3 rounded-lg">
                        <div className="h-16 w-16 rounded-md overflow-hidden bg-neutral-200">
                          <img 
                            src={item.image} 
                            alt={item.name} 
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium text-sm">{item.name}</h3>
                          <p className="text-xs text-muted-foreground mt-1">Qty: {item.quantity}</p>
                          <div className="flex justify-between items-center mt-2">
                            <span className="font-bold">${item.price.toFixed(2)}</span>
                            <button 
                              onClick={() => removeItem(item.id)}
                              className="text-destructive text-sm"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
                
                <div className="mt-auto pt-4 border-t">
                  <div className="flex justify-between mb-4">
                    <span className="font-medium">Total:</span>
                    <span className="font-bold text-lg">${totalPrice.toFixed(2)}</span>
                  </div>
                  <Button className="w-full">Checkout</Button>
                </div>
              </div>
            )}
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
