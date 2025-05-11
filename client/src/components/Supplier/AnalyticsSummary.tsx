import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";

interface Analytics {
  totalSales: string;
  orders: number;
  avgOrderValue: string;
  inventoryItems: number;
  salesChange: number;
  ordersChange: number;
  avgOrderValueChange: number;
  inventoryChange: number;
}

export default function AnalyticsSummary() {
  // Fetch analytics data
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['/api/supplier/analytics/summary'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  
  // Placeholder analytics
  const placeholderAnalytics: Analytics = {
    totalSales: "$4,285",
    orders: 57,
    avgOrderValue: "$75.18",
    inventoryItems: 143,
    salesChange: 8.5,
    ordersChange: 12.3,
    avgOrderValueChange: -2.1,
    inventoryChange: 0
  };
  
  const data = analytics || placeholderAnalytics;
  
  return (
    <section className="mb-6">
      <h2 className="font-heading font-bold text-lg mb-3">Today's Overview</h2>
      <div className="grid grid-cols-2 gap-3">
        <Card className="bg-white overflow-hidden">
          <CardContent className="p-4">
            <p className="text-neutral-dark/70 text-sm mb-1">Total Sales</p>
            <p className="text-2xl font-bold text-primary">{data.totalSales}</p>
            <div className={`flex items-center mt-1 text-xs ${data.salesChange >= 0 ? 'text-success' : 'text-error'}`}>
              <span className="material-icons text-xs mr-1">
                {data.salesChange >= 0 ? 'arrow_upward' : 'arrow_downward'}
              </span>
              <span>{Math.abs(data.salesChange)}% from yesterday</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-white overflow-hidden">
          <CardContent className="p-4">
            <p className="text-neutral-dark/70 text-sm mb-1">Orders</p>
            <p className="text-2xl font-bold text-primary">{data.orders}</p>
            <div className={`flex items-center mt-1 text-xs ${data.ordersChange >= 0 ? 'text-success' : 'text-error'}`}>
              <span className="material-icons text-xs mr-1">
                {data.ordersChange >= 0 ? 'arrow_upward' : 'arrow_downward'}
              </span>
              <span>{Math.abs(data.ordersChange)}% from yesterday</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-white overflow-hidden">
          <CardContent className="p-4">
            <p className="text-neutral-dark/70 text-sm mb-1">Avg. Order Value</p>
            <p className="text-2xl font-bold text-primary">{data.avgOrderValue}</p>
            <div className={`flex items-center mt-1 text-xs ${data.avgOrderValueChange >= 0 ? 'text-success' : 'text-error'}`}>
              <span className="material-icons text-xs mr-1">
                {data.avgOrderValueChange >= 0 ? 'arrow_upward' : 'arrow_downward'}
              </span>
              <span>{Math.abs(data.avgOrderValueChange)}% from yesterday</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-white overflow-hidden">
          <CardContent className="p-4">
            <p className="text-neutral-dark/70 text-sm mb-1">Inventory Items</p>
            <p className="text-2xl font-bold text-primary">{data.inventoryItems}</p>
            <div className="flex items-center mt-1 text-neutral-dark/50 text-xs">
              <span>No change</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
