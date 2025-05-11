import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import Layout from "@/components/Layout";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import api from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

export default function OrdersPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [updating, setUpdating] = useState(false);
  const [statusToUpdate, setStatusToUpdate] = useState<string>("");
  
  // Fetch supplier orders
  const { data: orders, isLoading: isLoadingOrders } = useQuery({
    queryKey: ['/api/supplier/orders/recent', user?.id],
    staleTime: 60 * 1000, // 1 minute
    enabled: !!user?.id,
  });
  
  // Filter orders based on active tab and search query
  const getFilteredOrders = () => {
    if (!orders) return [];
    
    let filtered = [...orders];
    
    // Filter by tab
    if (activeTab !== "all") {
      filtered = filtered.filter(order => order.status === activeTab);
    }
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(order => 
        order.id.toString().includes(query)
      );
    }
    
    // Sort by date (newest first)
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return filtered;
  };
  
  const filteredOrders = getFilteredOrders();
  
  // Handle order view
  const handleViewOrder = (order: any) => {
    setSelectedOrder(order);
  };
  
  // Handle order status update
  const handleUpdateStatus = async () => {
    if (!selectedOrder || !statusToUpdate) return;
    
    setUpdating(true);
    
    try {
      await api.updateOrderStatus(selectedOrder.id, statusToUpdate);
      
      toast({
        title: "Order Status Updated",
        description: `Order #${selectedOrder.id} has been updated to ${statusToUpdate}.`,
      });
      
      // Update the order in the UI
      queryClient.invalidateQueries({ queryKey: ['/api/supplier/orders/recent'] });
      
      // Update the selected order
      setSelectedOrder({
        ...selectedOrder,
        status: statusToUpdate
      });
      
      setStatusToUpdate("");
    } catch (error) {
      toast({
        title: "Error Updating Order",
        description: "An error occurred while updating the order status.",
        variant: "destructive",
      });
      console.error("Error updating order status:", error);
    } finally {
      setUpdating(false);
    }
  };
  
  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', { 
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hour12: true
    }).format(date);
  };
  
  // Get badge variant based on status
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "completed":
        return "success";
      case "in-progress":
        return "warning";
      case "pending":
        return "secondary";
      case "cancelled":
        return "destructive";
      default:
        return "outline";
    }
  };
  
  return (
    <Layout activeTab="orders">
      <main className="px-4 py-4 pb-20">
        <div className="flex justify-between items-center mb-4">
          <h1 className="font-heading font-bold text-2xl">Orders</h1>
          <Button variant="outline">Export Orders</Button>
        </div>
        
        {/* Order Statistics */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Today's Orders</p>
                <p className="text-3xl font-bold text-primary">
                  {orders?.filter((order: any) => {
                    const today = new Date();
                    const orderDate = new Date(order.createdAt);
                    return (
                      orderDate.getDate() === today.getDate() &&
                      orderDate.getMonth() === today.getMonth() &&
                      orderDate.getFullYear() === today.getFullYear()
                    );
                  }).length || 0}
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Pending Orders</p>
                <p className="text-3xl font-bold text-warning">
                  {orders?.filter((order: any) => order.status === "pending").length || 0}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Search & Filter */}
        <div className="flex flex-col space-y-3 mb-6">
          <div className="relative">
            <Input
              type="search"
              placeholder="Search orders by ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
            <span className="material-icons absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
              search
            </span>
          </div>
          
          <div className="flex space-x-2">
            <Select defaultValue="newest">
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="highest">Highest Total</SelectItem>
                <SelectItem value="lowest">Lowest Total</SelectItem>
              </SelectContent>
            </Select>
            
            <div className="flex-1"></div>
            
            <Button variant="outline" className="flex items-center">
              <span className="material-icons text-sm mr-1">filter_list</span>
              Filters
            </Button>
          </div>
        </div>
        
        {/* Status Tabs */}
        <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
          <ScrollArea className="w-full pb-2">
            <div className="flex w-full">
              <TabsList className="flex h-10 bg-muted p-1 text-muted-foreground">
                <TabsTrigger value="all" className="text-sm">All Orders</TabsTrigger>
                <TabsTrigger value="pending" className="text-sm">Pending</TabsTrigger>
                <TabsTrigger value="in-progress" className="text-sm">In Progress</TabsTrigger>
                <TabsTrigger value="completed" className="text-sm">Completed</TabsTrigger>
                <TabsTrigger value="cancelled" className="text-sm">Cancelled</TabsTrigger>
              </TabsList>
            </div>
          </ScrollArea>
          
          <TabsContent value={activeTab} className="py-4">
            {isLoadingOrders ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : filteredOrders.length > 0 ? (
              <div className="space-y-4">
                {filteredOrders.map((order: any) => (
                  <Card 
                    key={order.id} 
                    className="overflow-hidden cursor-pointer hover:shadow-md transition"
                    onClick={() => handleViewOrder(order)}
                  >
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center space-x-2">
                            <h3 className="font-medium">Order #{order.id}</h3>
                            <Badge variant={getStatusBadgeVariant(order.status)}>
                              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatDate(order.createdAt)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">${order.total.toFixed(2)}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Items: {order.itemCount || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <span className="material-icons text-4xl text-muted-foreground mb-2">
                  receipt_long
                </span>
                <p className="text-muted-foreground">No orders found</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
      
      {/* Order Details Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Order #{selectedOrder?.id}</DialogTitle>
            <DialogDescription>
              Placed on {selectedOrder && formatDate(selectedOrder.createdAt)}
            </DialogDescription>
          </DialogHeader>
          
          {selectedOrder && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium">Status</p>
                  <Badge variant={getStatusBadgeVariant(selectedOrder.status)} className="mt-1">
                    {selectedOrder.status.charAt(0).toUpperCase() + selectedOrder.status.slice(1)}
                  </Badge>
                </div>
                
                <div className="text-right">
                  <p className="text-sm font-medium">Customer</p>
                  <p className="font-bold">Customer #{selectedOrder.userId}</p>
                </div>
              </div>
              
              <div className="border rounded-md p-4">
                <p className="text-sm font-medium mb-2">Order Items</p>
                <div className="space-y-2">
                  {/* In a real app, we would fetch order items */}
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <div className="h-8 w-8 bg-muted rounded-md"></div>
                      <p className="text-sm">Sample Product (2)</p>
                    </div>
                    <p className="font-medium">$50.00</p>
                  </div>
                </div>
                
                <div className="border-t mt-4 pt-4">
                  <div className="flex justify-between mb-1">
                    <p className="text-sm">Subtotal</p>
                    <p className="text-sm">${(selectedOrder.total * 0.9).toFixed(2)}</p>
                  </div>
                  <div className="flex justify-between mb-1">
                    <p className="text-sm">Tax</p>
                    <p className="text-sm">${(selectedOrder.total * 0.1).toFixed(2)}</p>
                  </div>
                  <div className="flex justify-between font-bold">
                    <p>Total</p>
                    <p>${selectedOrder.total.toFixed(2)}</p>
                  </div>
                </div>
              </div>
              
              <div>
                <p className="text-sm font-medium mb-2">Update Status</p>
                <div className="flex space-x-2">
                  <Select value={statusToUpdate} onValueChange={setStatusToUpdate}>
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select new status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in-progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button 
                    onClick={handleUpdateStatus} 
                    disabled={!statusToUpdate || updating || statusToUpdate === selectedOrder.status}
                  >
                    {updating ? "Updating..." : "Update"}
                  </Button>
                </div>
              </div>
              
              <DialogFooter>
                <Button variant="outline">Print Order</Button>
                <Button>Contact Customer</Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
