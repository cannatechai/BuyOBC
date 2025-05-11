import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";

interface Order {
  id: string;
  date: string;
  status: "completed" | "in-progress" | "pending" | "cancelled";
  itemCount: number;
  total: number;
}

export default function RecentOrders() {
  // Fetch recent orders
  const { data: recentOrders, isLoading } = useQuery({
    queryKey: ['/api/supplier/orders/recent'],
    staleTime: 60 * 1000, // 1 minute
  });
  
  // Placeholder orders
  const placeholderOrders: Order[] = [
    {
      id: "#35892",
      date: "Today, 2:34 PM",
      status: "completed",
      itemCount: 4,
      total: 125.50
    },
    {
      id: "#35871",
      date: "Today, 11:22 AM",
      status: "in-progress",
      itemCount: 2,
      total: 78.25
    },
    {
      id: "#35864",
      date: "Yesterday, 5:48 PM",
      status: "completed",
      itemCount: 6,
      total: 215.75
    }
  ];
  
  const orders = recentOrders || placeholderOrders;
  
  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "completed":
        return "bg-success/10 text-success";
      case "in-progress":
        return "bg-warning/10 text-warning";
      case "pending":
        return "bg-accent/10 text-accent";
      case "cancelled":
        return "bg-destructive/10 text-destructive";
      default:
        return "bg-muted text-muted-foreground";
    }
  };
  
  const getStatusLabel = (status: Order["status"]) => {
    switch (status) {
      case "completed":
        return "Completed";
      case "in-progress":
        return "In Progress";
      case "pending":
        return "Pending";
      case "cancelled":
        return "Cancelled";
      default:
        return status;
    }
  };
  
  return (
    <section className="mb-6">
      <div className="flex justify-between items-center mb-3">
        <h2 className="font-heading font-bold text-lg">Recent Orders</h2>
        <Link href="/orders">
          <Button variant="link" className="text-primary text-sm">View All</Button>
        </Link>
      </div>
      
      <Card className="bg-white shadow-sm overflow-hidden">
        <CardContent className="p-0">
          <div className="divide-y divide-neutral">
            {orders.map((order) => (
              <div key={order.id} className="p-3">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="text-sm font-medium">Order {order.id}</p>
                    <p className="text-xs text-neutral-dark/70">{order.date}</p>
                  </div>
                  <span className={`${getStatusColor(order.status)} text-xs px-2 py-1 rounded-full`}>
                    {getStatusLabel(order.status)}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <p className="text-sm">
                    <span className="text-neutral-dark/70">Items:</span> <span className="font-medium">{order.itemCount}</span>
                  </p>
                  <p className="font-bold">${order.total.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
