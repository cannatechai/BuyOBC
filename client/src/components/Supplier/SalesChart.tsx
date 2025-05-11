import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type TimePeriod = "week" | "month" | "year";

interface ChartData {
  period: TimePeriod;
  labels: string[];
  values: number[];
}

export default function SalesChart() {
  const [period, setPeriod] = useState<TimePeriod>("week");
  
  // Fetch chart data
  const { data: chartData, isLoading } = useQuery({
    queryKey: ['/api/supplier/analytics/sales', period],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  
  // Placeholder chart data
  const placeholderChartData: { [key in TimePeriod]: ChartData } = {
    week: {
      period: "week",
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon", "Tue"],
      values: [40, 65, 45, 70, 90, 80, 60, 85, 75]
    },
    month: {
      period: "month",
      labels: Array.from({ length: 30 }, (_, i) => `${i + 1}`),
      values: Array.from({ length: 30 }, () => Math.floor(Math.random() * 90) + 10)
    },
    year: {
      period: "year",
      labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      values: [50, 65, 75, 60, 70, 85, 80, 70, 65, 75, 80, 90]
    }
  };
  
  const data = chartData || placeholderChartData[period];
  
  return (
    <Card className="bg-white shadow-sm mb-6">
      <CardHeader className="pb-0">
        <div className="flex justify-between items-center">
          <CardTitle className="font-heading font-medium text-base">Sales Performance</CardTitle>
          <Tabs value={period} onValueChange={(value) => setPeriod(value as TimePeriod)}>
            <TabsList>
              <TabsTrigger value="week">Week</TabsTrigger>
              <TabsTrigger value="month">Month</TabsTrigger>
              <TabsTrigger value="year">Year</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-60 relative mt-4">
          <div className="absolute inset-x-0 bottom-0 h-48">
            <div className="relative h-full">
              {/* Bars */}
              {data.values.map((value, index) => {
                const position = (index / data.values.length) * 100;
                const height = `${value}%`;
                return (
                  <div 
                    key={index}
                    className="absolute bottom-0 bg-primary rounded-t"
                    style={{ 
                      height, 
                      left: `${position + 5}%`,
                      width: '6px'
                    }}
                  ></div>
                );
              })}
              
              {/* X-axis labels */}
              {data.labels.map((label, index) => {
                const position = (index / data.labels.length) * 100;
                return (
                  <div 
                    key={index}
                    className="absolute bottom-[-20px] text-xs text-neutral-dark/70"
                    style={{ left: `${position + 5}%` }}
                  >
                    {label}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
