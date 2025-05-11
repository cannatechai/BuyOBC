import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/context/NotificationContext";
import Layout from "@/components/Layout";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import LoyaltyWidget from "@/components/Consumer/LoyaltyWidget";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const { notifications } = useNotifications();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("profile");
  
  // Fetch user orders
  const { data: orders, isLoading: isLoadingOrders } = useQuery({
    queryKey: ['/api/orders', user?.id],
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!user?.id,
  });
  
  // Fetch user rewards
  const { data: userLoyalty, isLoading: isLoadingLoyalty } = useQuery({
    queryKey: ['/api/loyalty/user', user?.id],
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!user?.id,
  });
  
  const handleLogout = () => {
    logout();
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out.",
    });
  };
  
  const getInitials = (name: string) => {
    if (!name) return "U";
    return name.split(" ").map(n => n[0]).join("").toUpperCase();
  };
  
  return (
    <Layout activeTab="profile">
      <div className="pb-20">
        {/* Profile Header */}
        <div className="bg-gradient-to-r from-primary to-accent text-white p-6">
          <div className="flex items-center">
            <Avatar className="h-20 w-20 border-2 border-white">
              <AvatarImage src="" />
              <AvatarFallback className="text-2xl">{getInitials(user?.fullName || "")}</AvatarFallback>
            </Avatar>
            
            <div className="ml-4">
              <h1 className="font-heading font-bold text-xl">{user?.fullName}</h1>
              <p className="text-white/80">{user?.email}</p>
              <div className="flex items-center mt-2">
                <span className="bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">
                  {userLoyalty?.tier || "Bronze"} Member
                </span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Tabs Section */}
        <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="px-4 pt-2">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="orders">Orders</TabsTrigger>
              <TabsTrigger value="rewards">Rewards</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="profile" className="p-4">
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Your personal information and preferences</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">Full Name</p>
                    <p>{user?.fullName}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">Email</p>
                    <p>{user?.email}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">Location</p>
                    <p>{user?.location || "Not set"}</p>
                  </div>
                  
                  <div className="pt-4">
                    <Button className="w-full" onClick={() => setActiveTab("settings")}>
                      Edit Profile
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <div className="mt-6">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle>Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {notifications.slice(0, 3).map((notification) => (
                      <div key={notification.id} className="flex items-start space-x-3">
                        <div className={`mt-0.5 flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${
                          notification.type === 'promo' ? 'bg-secondary/20 text-secondary' :
                          notification.type === 'order' ? 'bg-primary/20 text-primary' :
                          'bg-accent/20 text-accent'
                        }`}>
                          <span className="material-icons text-sm">
                            {notification.type === 'promo' ? 'local_offer' :
                            notification.type === 'order' ? 'shopping_bag' :
                            'notifications'}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-sm">{notification.title}</p>
                          <p className="text-xs text-muted-foreground">{notification.message}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(notification.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="orders" className="p-4">
            <Card>
              <CardHeader>
                <CardTitle>Order History</CardTitle>
                <CardDescription>View your past orders and their status</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingOrders ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : orders && orders.length > 0 ? (
                  <div className="space-y-4">
                    {orders.map((order: any) => (
                      <div key={order.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="font-medium">Order #{order.id}</h3>
                            <p className="text-xs text-muted-foreground">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge variant={
                            order.status === "completed" ? "success" :
                            order.status === "in-progress" ? "warning" :
                            order.status === "cancelled" ? "destructive" : "outline"
                          }>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </Badge>
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <p className="text-sm">Total: <span className="font-bold">${order.total.toFixed(2)}</span></p>
                          <Button variant="outline" size="sm">View Details</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <span className="material-icons text-4xl text-muted-foreground mb-2">
                      shopping_bag
                    </span>
                    <p className="text-muted-foreground">No orders found</p>
                    <Button variant="outline" className="mt-4">Start Shopping</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="rewards">
            <div className="p-4">
              <LoyaltyWidget />
              
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Ways to Earn Points</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { action: "Make a Purchase", points: "10 points per $1", icon: "shopping_bag" },
                      { action: "Complete Educational Modules", points: "100 points per module", icon: "school" },
                      { action: "Write a Product Review", points: "50 points per review", icon: "rate_review" },
                      { action: "Refer a Friend", points: "250 points per referral", icon: "person_add" }
                    ].map((item) => (
                      <div key={item.action} className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mr-3">
                          <span className="material-icons text-primary">{item.icon}</span>
                        </div>
                        <div>
                          <p className="font-medium">{item.action}</p>
                          <p className="text-xs text-muted-foreground">{item.points}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="settings" className="p-4">
            <Card>
              <CardHeader>
                <CardTitle>Account Settings</CardTitle>
                <CardDescription>Update your account preferences</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="font-medium mb-2">Notification Preferences</p>
                    <div className="space-y-2">
                      {[
                        { title: "Order Updates", description: "Get notified about your order status" },
                        { title: "Promotions & Deals", description: "Receive special offers and discounts" },
                        { title: "New Products", description: "Be the first to know about new arrivals" },
                        { title: "Educational Content", description: "Get notified about new articles and videos" }
                      ].map((item) => (
                        <div key={item.title} className="flex items-start space-x-2">
                          <div className="h-5 w-5 bg-primary rounded-sm mt-0.5"></div>
                          <div>
                            <p className="text-sm font-medium">{item.title}</p>
                            <p className="text-xs text-muted-foreground">{item.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-2 pt-4">
                    <Button variant="outline" className="w-full">Change Password</Button>
                    <Button variant="outline" className="w-full">Update Payment Methods</Button>
                    <Button variant="outline" className="w-full">Edit Delivery Addresses</Button>
                    <Button variant="destructive" className="w-full mt-4" onClick={handleLogout}>Log Out</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <div className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Legal & Privacy</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <button className="flex justify-between items-center w-full text-left">
                      <span className="text-sm">Terms of Service</span>
                      <span className="material-icons text-sm text-muted-foreground">chevron_right</span>
                    </button>
                    <button className="flex justify-between items-center w-full text-left">
                      <span className="text-sm">Privacy Policy</span>
                      <span className="material-icons text-sm text-muted-foreground">chevron_right</span>
                    </button>
                    <button className="flex justify-between items-center w-full text-left">
                      <span className="text-sm">Cookie Policy</span>
                      <span className="material-icons text-sm text-muted-foreground">chevron_right</span>
                    </button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
