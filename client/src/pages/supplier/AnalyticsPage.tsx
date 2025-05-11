import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import Layout from "@/components/Layout";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { headsetClient } from "@/lib/headsetClient";
import SalesChart from "@/components/Supplier/SalesChart";

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [timePeriod, setTimePeriod] = useState("week");
  const [activeTab, setActiveTab] = useState("sales");
  
  // Set supplier ID for Headset client
  useEffect(() => {
    if (user?.id) {
      headsetClient.setSupplier(user.id);
    }
  }, [user?.id]);
  
  // Fetch analytics summary
  const { data: analyticsSummary, isLoading: isLoadingSummary } = useQuery({
    queryKey: ['/api/supplier/analytics/summary', user?.id],
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!user?.id,
  });
  
  // Fetch sales data
  const { data: salesData, isLoading: isLoadingSales } = useQuery({
    queryKey: ['/api/supplier/analytics/sales', user?.id, timePeriod],
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!user?.id,
  });
  
  // Fetch Headset market insights
  const { data: marketInsights, isLoading: isLoadingInsights } = useQuery({
    queryKey: ['headset/marketInsights', user?.id],
    queryFn: () => headsetClient.getMarketInsights(),
    staleTime: 60 * 60 * 1000, // 60 minutes
    enabled: !!user?.id,
  });
  
  // Fetch Headset product analytics
  const { data: productAnalytics, isLoading: isLoadingProductAnalytics } = useQuery({
    queryKey: ['headset/productAnalytics', user?.id],
    queryFn: () => headsetClient.getProductAnalytics(),
    staleTime: 30 * 60 * 1000, // 30 minutes
    enabled: !!user?.id,
  });
  
  // Calculate percent of goal
  const calculatePercentOfGoal = (value: number, goal: number) => {
    if (!goal) return 0;
    return Math.min(Math.round((value / goal) * 100), 100);
  };
  
  return (
    <Layout activeTab="analytics">
      <main className="px-4 py-4 pb-20">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="font-heading font-bold text-2xl">Analytics</h1>
            <p className="text-muted-foreground text-sm">
              Track your business performance and insights
            </p>
          </div>
          <Button variant="outline">
            <span className="material-icons mr-1 text-sm">download</span>
            Export Data
          </Button>
        </div>
        
        {/* Analytics Overview */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Today's Sales</p>
                <p className="text-3xl font-bold text-primary">
                  {isLoadingSummary ? "..." : analyticsSummary?.totalSales || "$0.00"}
                </p>
                <div className="flex items-center justify-center mt-1 text-xs text-success">
                  <span className="material-icons text-xs mr-1">
                    {analyticsSummary?.salesChange >= 0 ? 'arrow_upward' : 'arrow_downward'}
                  </span>
                  <span>
                    {analyticsSummary ? `${Math.abs(analyticsSummary.salesChange)}% from yesterday` : ""}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Orders</p>
                <p className="text-3xl font-bold text-primary">
                  {isLoadingSummary ? "..." : analyticsSummary?.orders || 0}
                </p>
                <div className="flex items-center justify-center mt-1 text-xs text-success">
                  <span className="material-icons text-xs mr-1">
                    {analyticsSummary?.ordersChange >= 0 ? 'arrow_upward' : 'arrow_downward'}
                  </span>
                  <span>
                    {analyticsSummary ? `${Math.abs(analyticsSummary.ordersChange)}% from yesterday` : ""}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Avg. Order Value</p>
                <p className="text-3xl font-bold text-primary">
                  {isLoadingSummary ? "..." : analyticsSummary?.avgOrderValue || "$0.00"}
                </p>
                <div className={`flex items-center justify-center mt-1 text-xs ${
                  analyticsSummary?.avgOrderValueChange >= 0 ? 'text-success' : 'text-destructive'
                }`}>
                  <span className="material-icons text-xs mr-1">
                    {analyticsSummary?.avgOrderValueChange >= 0 ? 'arrow_upward' : 'arrow_downward'}
                  </span>
                  <span>
                    {analyticsSummary ? `${Math.abs(analyticsSummary.avgOrderValueChange)}% from yesterday` : ""}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Monthly Goal</p>
                <p className="text-3xl font-bold text-primary">64%</p>
                <div className="w-full bg-muted rounded-full h-2 mt-2">
                  <div
                    className="bg-primary h-2 rounded-full"
                    style={{ width: "64%" }}
                  ></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Analytics Tabs */}
        <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="sales">Sales</TabsTrigger>
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="customers">Customers</TabsTrigger>
          </TabsList>
          
          <TabsContent value="sales" className="pt-4">
            <Card className="mb-6">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Sales Performance</CardTitle>
                    <CardDescription>Track your sales over time</CardDescription>
                  </div>
                  <Select value={timePeriod} onValueChange={setTimePeriod}>
                    <SelectTrigger className="w-[120px]">
                      <SelectValue placeholder="Period" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="week">Week</SelectItem>
                      <SelectItem value="month">Month</SelectItem>
                      <SelectItem value="year">Year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <SalesChart />
                
                {/* Sales metrics */}
                <div className="grid grid-cols-3 gap-4 mt-4">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Total Sales</p>
                    <p className="text-xl font-bold">
                      ${salesData?.total ? (salesData.total / 1000).toFixed(1) + 'k' : "0"}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Average Daily</p>
                    <p className="text-xl font-bold">
                      ${salesData?.average ? salesData.average.toFixed(2) : "0"}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Peak Day</p>
                    <p className="text-xl font-bold">
                      {salesData?.labels[salesData.values.indexOf(Math.max(...salesData.values))] || "N/A"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Category Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Category Performance</CardTitle>
                <CardDescription>Sales breakdown by product category</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingProductAnalytics ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {productAnalytics?.categoryBreakdown.map((category: any) => (
                      <div key={category.category}>
                        <div className="flex justify-between items-center mb-1">
                          <div className="flex items-center">
                            <span className="font-medium">{category.category}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-medium">
                              ${category.revenue.toLocaleString()}
                            </span>
                            <span className="text-xs text-muted-foreground ml-1">
                              ({category.percentage}%)
                            </span>
                          </div>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2.5">
                          <div
                            className="bg-primary h-2.5 rounded-full"
                            style={{ width: `${category.percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="products" className="pt-4">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Top Selling Products</CardTitle>
                <CardDescription>Your best performing products by revenue</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingProductAnalytics ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {productAnalytics?.topProducts.map((product: any, index: number) => (
                      <div key={product.name} className="flex items-center">
                        <div className="flex-shrink-0 w-8 text-center font-bold text-muted-foreground">
                          {index + 1}
                        </div>
                        <div className="flex-1 ml-2">
                          <div className="font-medium">{product.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {product.units} units sold
                          </div>
                        </div>
                        <div className="font-bold">
                          ${product.revenue.toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Product Analytics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Inventory Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center rounded-full w-24 h-24 bg-muted">
                      <span className="text-2xl font-bold">{analyticsSummary?.inventoryItems || 0}</span>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">Total Products</p>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm">Low Stock Items</span>
                        <span className="text-sm font-medium">12</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2.5">
                        <div
                          className="bg-destructive h-2.5 rounded-full"
                          style={{ width: "8%" }}
                        ></div>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm">Out of Stock Items</span>
                        <span className="text-sm font-medium">3</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2.5">
                        <div
                          className="bg-destructive h-2.5 rounded-full"
                          style={{ width: "2%" }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Product Ratings</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center rounded-full w-24 h-24 bg-muted">
                      <div className="flex items-center">
                        <span className="text-2xl font-bold">{productAnalytics?.averageRating || 0}</span>
                        <span className="material-icons text-yellow-400 ml-1">star</span>
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">Average Rating</p>
                  </div>
                  
                  <div className="space-y-2">
                    {[5, 4, 3, 2, 1].map((rating) => (
                      <div key={rating} className="flex items-center">
                        <span className="w-3">{rating}</span>
                        <span className="material-icons text-yellow-400 text-sm mx-1">star</span>
                        <div className="flex-1 mx-2">
                          <div className="w-full bg-muted rounded-full h-2">
                            <div
                              className="bg-yellow-400 h-2 rounded-full"
                              style={{ 
                                width: `${100 - Math.abs((rating - productAnalytics?.averageRating) * 30)}%`
                              }}
                            ></div>
                          </div>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {Math.round(100 - Math.abs((rating - (productAnalytics?.averageRating || 0)) * 30))}%
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="customers" className="pt-4">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Customer Demographics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-sm font-medium mb-3">Age Distribution</h3>
                    <div className="space-y-3">
                      {[
                        { age: "21-25", percent: 15 },
                        { age: "26-30", percent: 28 },
                        { age: "31-40", percent: 35 },
                        { age: "41-50", percent: 15 },
                        { age: "51+", percent: 7 }
                      ].map((group) => (
                        <div key={group.age}>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm">{group.age}</span>
                            <span className="text-sm">{group.percent}%</span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2">
                            <div
                              className="bg-primary h-2 rounded-full"
                              style={{ width: `${group.percent}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium mb-3">Purchase Frequency</h3>
                    <div className="space-y-3">
                      {[
                        { frequency: "Weekly", percent: 22 },
                        { frequency: "Bi-weekly", percent: 34 },
                        { frequency: "Monthly", percent: 28 },
                        { frequency: "Quarterly", percent: 11 },
                        { frequency: "Infrequent", percent: 5 }
                      ].map((group) => (
                        <div key={group.frequency}>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm">{group.frequency}</span>
                            <span className="text-sm">{group.percent}%</span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2">
                            <div
                              className="bg-primary h-2 rounded-full"
                              style={{ width: `${group.percent}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Customer Retention</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center rounded-full w-24 h-24 bg-primary/10">
                      <span className="text-2xl font-bold text-primary">78%</span>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">Retention Rate</p>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm">New Customers</span>
                        <span className="text-sm">22%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-secondary h-2 rounded-full"
                          style={{ width: "22%" }}
                        ></div>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm">Returning Customers</span>
                        <span className="text-sm">78%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full"
                          style={{ width: "78%" }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Loyalty Program</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold">325</div>
                      <p className="text-xs text-muted-foreground">Active Members</p>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold">42%</div>
                      <p className="text-xs text-muted-foreground">Participation Rate</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm">Bronze</span>
                        <span className="text-sm">45%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-amber-600 h-2 rounded-full"
                          style={{ width: "45%" }}
                        ></div>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm">Silver</span>
                        <span className="text-sm">30%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-neutral-400 h-2 rounded-full"
                          style={{ width: "30%" }}
                        ></div>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm">Gold</span>
                        <span className="text-sm">18%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-yellow-400 h-2 rounded-full"
                          style={{ width: "18%" }}
                        ></div>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm">Platinum</span>
                        <span className="text-sm">7%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full"
                          style={{ width: "7%" }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
        
        {/* Headset Integration Banner */}
        <div className="mt-6 bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center">
              <img 
                src="https://headset.io/wp-content/themes/headset/assets/images/logo.png" 
                alt="Headset Logo" 
                className="h-5 mr-2"
                style={{ filter: "grayscale(100%)" }}
              />
              <h2 className="font-heading font-bold text-lg">Headset Analytics</h2>
            </div>
            <Button size="sm">View Full Dashboard</Button>
          </div>
          <p className="text-sm text-neutral-dark/70 mb-4">
            For more detailed analytics and industry benchmarking, connect your Headset account to access advanced reporting tools.
          </p>
        </div>
      </main>
    </Layout>
  );
}
