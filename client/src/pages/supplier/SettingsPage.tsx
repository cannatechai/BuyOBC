import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { firebaseClient } from "@/lib/firebaseClient";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("profile");
  const [saveLoading, setSaveLoading] = useState(false);
  
  const handleLogout = () => {
    logout();
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out.",
    });
  };
  
  const handleSaveSettings = () => {
    setSaveLoading(true);
    
    // Simulate saving settings
    setTimeout(() => {
      setSaveLoading(false);
      
      toast({
        title: "Settings Saved",
        description: "Your settings have been successfully updated.",
      });
    }, 1000);
  };
  
  const handleSetupPushNotifications = async () => {
    if (!user) return;
    
    const success = await firebaseClient.requestNotificationPermission(user.id);
    
    if (success) {
      toast({
        title: "Push Notifications Enabled",
        description: "You will now receive push notifications for important updates.",
      });
    } else {
      toast({
        title: "Failed to Enable Push Notifications",
        description: "Please check your browser settings and try again.",
        variant: "destructive",
      });
    }
  };
  
  const getInitials = (name: string) => {
    if (!name) return "U";
    return name.split(" ").map(n => n[0]).join("").toUpperCase();
  };
  
  return (
    <Layout activeTab="settings">
      <main className="px-4 py-4 pb-20">
        <div className="mb-6">
          <h1 className="font-heading font-bold text-2xl">Account Settings</h1>
          <p className="text-muted-foreground text-sm">
            Manage your account settings and preferences
          </p>
        </div>
        
        <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="integrations">Integrations</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
          </TabsList>
          
          <TabsContent value="profile" className="pt-4">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Business Information</CardTitle>
                <CardDescription>
                  Update your business details and contact information
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex items-center space-x-4">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src="" />
                      <AvatarFallback className="text-lg bg-primary text-white">
                        {getInitials(user?.businessName || user?.fullName || "")}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div>
                      <Button variant="outline" size="sm" className="mb-1">
                        Change Logo
                      </Button>
                      <p className="text-xs text-muted-foreground">
                        Recommended: 512x512px JPG or PNG
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <Label htmlFor="businessName">Business Name</Label>
                      <Input 
                        id="businessName" 
                        defaultValue={user?.businessName || ""} 
                        className="mt-1"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="email">Email Address</Label>
                      <Input 
                        id="email" 
                        type="email" 
                        defaultValue={user?.email || ""} 
                        className="mt-1"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input id="phone" className="mt-1" />
                    </div>
                    
                    <div className="col-span-2">
                      <Label htmlFor="address">Business Address</Label>
                      <Input id="address" className="mt-1" />
                    </div>
                    
                    <div>
                      <Label htmlFor="city">City</Label>
                      <Input id="city" className="mt-1" />
                    </div>
                    
                    <div>
                      <Label htmlFor="zipCode">ZIP Code</Label>
                      <Input id="zipCode" className="mt-1" />
                    </div>
                    
                    <div className="col-span-2">
                      <Label htmlFor="website">Website</Label>
                      <Input id="website" className="mt-1" />
                    </div>
                  </div>
                  
                  <div className="flex justify-end space-x-2">
                    <Button variant="outline">Cancel</Button>
                    <Button onClick={handleSaveSettings} disabled={saveLoading}>
                      {saveLoading ? "Saving..." : "Save Changes"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Security</CardTitle>
                <CardDescription>
                  Update your password and security settings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="currentPassword">Current Password</Label>
                    <Input 
                      id="currentPassword" 
                      type="password" 
                      className="mt-1"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="newPassword">New Password</Label>
                      <Input 
                        id="newPassword" 
                        type="password" 
                        className="mt-1"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="confirmPassword">Confirm New Password</Label>
                      <Input 
                        id="confirmPassword" 
                        type="password" 
                        className="mt-1"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium mb-3">Two-Factor Authentication</h3>
                    <div className="flex items-start space-x-3">
                      <Switch id="twoFactor" />
                      <div>
                        <Label htmlFor="twoFactor" className="cursor-pointer">
                          Enable Two-Factor Authentication
                        </Label>
                        <p className="text-xs text-muted-foreground mt-1">
                          Add an extra layer of security to your account by requiring a verification code in addition to your password.
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <h3 className="text-sm font-medium text-destructive mb-3">Danger Zone</h3>
                    <div className="space-y-3">
                      <Button variant="outline" className="w-full border-destructive text-destructive hover:bg-destructive/10">
                        Delete Account
                      </Button>
                      <Button variant="outline" className="w-full" onClick={handleLogout}>
                        Log Out
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="integrations" className="pt-4">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>API Integrations</CardTitle>
                <CardDescription>
                  Connect third-party services to enhance your dispensary operations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Weedmaps */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="h-12 w-12 rounded-lg bg-neutral-100 flex items-center justify-center">
                        <img 
                          src="https://weedmaps.com/favicon-32x32.png"
                          alt="Weedmaps Logo" 
                          className="h-8"
                        />
                      </div>
                      <div>
                        <h3 className="font-medium">Weedmaps</h3>
                        <p className="text-sm text-muted-foreground">
                          Sync your inventory and manage your menu
                        </p>
                      </div>
                    </div>
                    <Button variant="outline">Connect</Button>
                  </div>
                  
                  <Separator />
                  
                  {/* Headset */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="h-12 w-12 rounded-lg bg-neutral-100 flex items-center justify-center">
                        <img 
                          src="https://headset.io/wp-content/themes/headset/assets/images/logo.png" 
                          alt="Headset Logo" 
                          className="h-5"
                          style={{ filter: "grayscale(100%)" }}
                        />
                      </div>
                      <div>
                        <h3 className="font-medium">Headset</h3>
                        <p className="text-sm text-muted-foreground">
                          Access advanced analytics and reporting
                        </p>
                      </div>
                    </div>
                    <Button variant="outline">Connect</Button>
                  </div>
                  
                  <Separator />
                  
                  {/* Firebase */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="h-12 w-12 rounded-lg bg-neutral-100 flex items-center justify-center">
                        <span className="material-icons">notifications_active</span>
                      </div>
                      <div>
                        <h3 className="font-medium">Push Notifications</h3>
                        <p className="text-sm text-muted-foreground">
                          Send real-time alerts to your customers
                        </p>
                      </div>
                    </div>
                    <Button variant="outline" onClick={handleSetupPushNotifications}>
                      Setup
                    </Button>
                  </div>
                  
                  <Separator />
                  
                  {/* Payment Processor */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="h-12 w-12 rounded-lg bg-neutral-100 flex items-center justify-center">
                        <span className="material-icons">payments</span>
                      </div>
                      <div>
                        <h3 className="font-medium">Payment Processor</h3>
                        <p className="text-sm text-muted-foreground">
                          Connect your payment processor
                        </p>
                      </div>
                    </div>
                    <Button variant="outline">Connect</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Developer Settings</CardTitle>
                <CardDescription>
                  Access the API and developer tools
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="apiKey">API Key</Label>
                    <div className="flex mt-1">
                      <Input 
                        id="apiKey" 
                        value="••••••••••••••••••••••••••••••"
                        readOnly
                        className="rounded-r-none"
                      />
                      <Button
                        variant="outline" 
                        className="rounded-l-none border-l-0"
                      >
                        Copy
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-sm font-medium">Webhook URL</h3>
                      <p className="text-xs text-muted-foreground">
                        Receive notifications for various events
                      </p>
                    </div>
                    <Button variant="outline" size="sm">Configure</Button>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-sm font-medium">API Documentation</h3>
                      <p className="text-xs text-muted-foreground">
                        Learn how to integrate with our API
                      </p>
                    </div>
                    <Button variant="outline" size="sm">View Docs</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="notifications" className="pt-4">
            <Card>
              <CardHeader>
                <CardTitle>Notification Preferences</CardTitle>
                <CardDescription>
                  Manage how and when you receive notifications
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-medium mb-3">Email Notifications</h3>
                    <div className="space-y-3">
                      {[
                        { id: "orderNotifications", label: "New Orders", description: "Receive an email when a new order is placed" },
                        { id: "inventoryAlerts", label: "Inventory Alerts", description: "Get notified when inventory levels are low" },
                        { id: "salesReports", label: "Daily Sales Reports", description: "Receive a daily summary of your sales" },
                        { id: "customerFeedback", label: "Customer Reviews", description: "Get notified when customers leave reviews" },
                      ].map((item) => (
                        <div key={item.id} className="flex items-start space-x-3">
                          <Switch id={item.id} defaultChecked />
                          <div>
                            <Label htmlFor={item.id} className="cursor-pointer">
                              {item.label}
                            </Label>
                            <p className="text-xs text-muted-foreground mt-1">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <h3 className="text-sm font-medium mb-3">Push Notifications</h3>
                    <div className="space-y-3">
                      {[
                        { id: "pushOrders", label: "New Orders", description: "Receive a push notification when a new order is placed" },
                        { id: "pushInventory", label: "Inventory Alerts", description: "Get notified when inventory levels are low" },
                        { id: "pushReviews", label: "Customer Reviews", description: "Get notified when customers leave reviews" },
                      ].map((item) => (
                        <div key={item.id} className="flex items-start space-x-3">
                          <Switch id={item.id} defaultChecked />
                          <div>
                            <Label htmlFor={item.id} className="cursor-pointer">
                              {item.label}
                            </Label>
                            <p className="text-xs text-muted-foreground mt-1">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <h3 className="text-sm font-medium mb-3">SMS Notifications</h3>
                    <div className="space-y-3">
                      <div className="flex items-start space-x-3">
                        <Switch id="smsOrders" />
                        <div>
                          <Label htmlFor="smsOrders" className="cursor-pointer">
                            Urgent Order Updates
                          </Label>
                          <p className="text-xs text-muted-foreground mt-1">
                            Receive SMS notifications for urgent order-related issues
                          </p>
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="phoneNumber">Phone Number for SMS</Label>
                        <Input id="phoneNumber" className="mt-1" placeholder="+1 (555) 123-4567" />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <Button onClick={handleSaveSettings} disabled={saveLoading}>
                      {saveLoading ? "Saving..." : "Save Preferences"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </Layout>
  );
}
