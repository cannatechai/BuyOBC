import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface InventoryAlert {
  id: number;
  type: "low-stock" | "expiration";
  title: string;
  description: string;
  icon: string;
  iconColor: string;
}

export default function InventoryAlerts() {
  // Fetch inventory alerts
  const { data: inventoryAlerts, isLoading, refetch } = useQuery({
    queryKey: ['/api/supplier/inventory/alerts'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  
  // Placeholder alerts
  const placeholderAlerts: InventoryAlert[] = [
    {
      id: 1,
      type: "low-stock",
      title: "Low Stock Alert",
      description: "Purple Punch 3.5g (5 units remaining)",
      icon: "warning",
      iconColor: "text-error"
    },
    {
      id: 2,
      type: "expiration",
      title: "Expiration Alert",
      description: "Bliss Gummies - Batch #4532 (14 days remaining)",
      icon: "schedule",
      iconColor: "text-warning"
    }
  ];
  
  const alerts = inventoryAlerts || placeholderAlerts;
  
  const handleAlertAction = async (alertId: number, action: string) => {
    try {
      await fetch(`/api/supplier/inventory/alerts/${alertId}/${action}`, {
        method: 'POST',
        credentials: 'include'
      });
      refetch();
    } catch (error) {
      console.error(`Failed to ${action} alert:`, error);
    }
  };
  
  return (
    <section className="mb-6">
      <h2 className="font-heading font-bold text-lg mb-3">Inventory Alerts</h2>
      
      <Card className="bg-white shadow-sm overflow-hidden">
        <CardContent className="p-0">
          <div className="divide-y divide-neutral">
            {alerts.length === 0 ? (
              <div className="p-4 text-center text-neutral-dark/70">
                No alerts at this time
              </div>
            ) : (
              alerts.map((alert) => (
                <div key={alert.id} className="p-3 flex items-center">
                  <div className={`h-10 w-10 rounded-full bg-${alert.iconColor.replace('text-', '')}/10 flex items-center justify-center mr-3`}>
                    <span className={`material-icons ${alert.iconColor}`}>{alert.icon}</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-medium">{alert.title}</h3>
                    <p className="text-xs text-neutral-dark/70">{alert.description}</p>
                  </div>
                  <Button
                    variant="ghost"
                    className="text-primary text-sm font-medium"
                    onClick={() => handleAlertAction(
                      alert.id, 
                      alert.type === "low-stock" ? "restock" : "view"
                    )}
                  >
                    {alert.type === "low-stock" ? "Restock" : "View"}
                  </Button>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
