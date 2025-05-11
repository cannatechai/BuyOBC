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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { weedmapsClient } from "@/lib/weedmapsClient";

export default function InventoryPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddProductDialog, setShowAddProductDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  
  // Fetch supplier products
  const { data: products, isLoading: isLoadingProducts } = useQuery({
    queryKey: ['/api/supplier/products', user?.id],
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!user?.id,
  });
  
  // Fetch low stock alerts
  const { data: inventoryAlerts, isLoading: isLoadingAlerts } = useQuery({
    queryKey: ['/api/supplier/inventory/alerts', user?.id],
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!user?.id,
  });
  
  // Fetch Weedmaps menu
  const { data: weedmapsMenu, isLoading: isLoadingWeedmaps } = useQuery({
    queryKey: ['/api/weedmaps/menu'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  
  // Filter products based on active tab and search query
  const getFilteredProducts = () => {
    if (!products) return [];
    
    let filtered = [...products];
    
    // Filter by tab
    if (activeTab !== "all") {
      filtered = filtered.filter(product => product.category.toLowerCase() === activeTab.toLowerCase());
    }
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(query) || 
        product.description.toLowerCase().includes(query)
      );
    }
    
    return filtered;
  };
  
  const filteredProducts = getFilteredProducts();
  
  // Get low stock product IDs for highlighting
  const getLowStockProductIds = () => {
    if (!inventoryAlerts) return new Set();
    
    return new Set(
      inventoryAlerts
        .filter((alert: any) => alert.type === "low-stock" && !alert.resolved)
        .map((alert: any) => alert.productId)
    );
  };
  
  const lowStockProductIds = getLowStockProductIds();
  
  // Handle product view/edit
  const handleViewProduct = (product: any) => {
    setSelectedProduct(product);
  };
  
  return (
    <Layout activeTab="inventory">
      <main className="px-4 py-4 pb-20">
        <div className="flex justify-between items-center mb-4">
          <h1 className="font-heading font-bold text-2xl">Inventory</h1>
          <Button onClick={() => setShowAddProductDialog(true)}>
            <span className="material-icons mr-1 text-sm">add</span>
            Add Product
          </Button>
        </div>
        
        {/* Search & Filter */}
        <div className="flex flex-col space-y-3 mb-6">
          <div className="relative">
            <Input
              type="search"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
            <span className="material-icons absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
              search
            </span>
          </div>
          
          <div className="flex space-x-2">
            <Select defaultValue="all">
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Products</SelectItem>
                <SelectItem value="low-stock">Low Stock</SelectItem>
                <SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
            
            <Select defaultValue="name">
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                <SelectItem value="price-desc">Price: High to Low</SelectItem>
                <SelectItem value="quantity">Quantity</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        {/* Category Tabs */}
        <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
          <ScrollArea className="w-full pb-2">
            <div className="flex w-full">
              <TabsList className="flex h-10 bg-muted p-1 text-muted-foreground">
                <TabsTrigger value="all" className="text-sm">All</TabsTrigger>
                <TabsTrigger value="flower" className="text-sm">Flower</TabsTrigger>
                <TabsTrigger value="pre-rolls" className="text-sm">Pre-Rolls</TabsTrigger>
                <TabsTrigger value="edibles" className="text-sm">Edibles</TabsTrigger>
                <TabsTrigger value="concentrates" className="text-sm">Concentrates</TabsTrigger>
                <TabsTrigger value="vapes" className="text-sm">Vapes</TabsTrigger>
              </TabsList>
            </div>
          </ScrollArea>
          
          <TabsContent value="all" className="py-4">
            {isLoadingProducts ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="space-y-4">
                {filteredProducts.map((product: any) => (
                  <Card 
                    key={product.id} 
                    className={`overflow-hidden cursor-pointer hover:shadow-md transition ${
                      lowStockProductIds.has(product.id) ? 'border-red-300' : ''
                    }`}
                    onClick={() => handleViewProduct(product)}
                  >
                    <CardContent className="p-0">
                      <div className="flex">
                        <div className="bg-neutral-100 w-24 h-24 flex-shrink-0">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-4 flex-1">
                          <div className="flex justify-between">
                            <div>
                              <h3 className="font-medium">{product.name}</h3>
                              <p className="text-xs text-muted-foreground mt-1">{product.category} | {product.strain}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold">${product.price.toFixed(2)}</p>
                              <div className="flex items-center mt-1">
                                {lowStockProductIds.has(product.id) ? (
                                  <Badge variant="destructive" className="text-xs">Low Stock</Badge>
                                ) : (
                                  <Badge variant="outline" className="text-xs">{product.quantity} in stock</Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center mt-2">
                            {product.featured && (
                              <Badge variant="secondary" className="text-xs mr-2">Featured</Badge>
                            )}
                            {product.weedmapsId && (
                              <Badge variant="outline" className="text-xs">Weedmaps</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <span className="material-icons text-4xl text-muted-foreground mb-2">
                  inventory_2
                </span>
                <p className="text-muted-foreground">No products found</p>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => setShowAddProductDialog(true)}
                >
                  Add Product
                </Button>
              </div>
            )}
          </TabsContent>
          
          {/* Other tabs have the same content, filtered by category */}
          {["flower", "pre-rolls", "edibles", "concentrates", "vapes"].map((tab) => (
            <TabsContent key={tab} value={tab} className="py-4">
              {/* Same content structure as "all" tab */}
              {isLoadingProducts ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : filteredProducts.length > 0 ? (
                <div className="space-y-4">
                  {filteredProducts.map((product: any) => (
                    <Card 
                      key={product.id} 
                      className={`overflow-hidden cursor-pointer hover:shadow-md transition ${
                        lowStockProductIds.has(product.id) ? 'border-red-300' : ''
                      }`}
                      onClick={() => handleViewProduct(product)}
                    >
                      <CardContent className="p-0">
                        <div className="flex">
                          <div className="bg-neutral-100 w-24 h-24 flex-shrink-0">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="p-4 flex-1">
                            <div className="flex justify-between">
                              <div>
                                <h3 className="font-medium">{product.name}</h3>
                                <p className="text-xs text-muted-foreground mt-1">{product.category} | {product.strain}</p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold">${product.price.toFixed(2)}</p>
                                <div className="flex items-center mt-1">
                                  {lowStockProductIds.has(product.id) ? (
                                    <Badge variant="destructive" className="text-xs">Low Stock</Badge>
                                  ) : (
                                    <Badge variant="outline" className="text-xs">{product.quantity} in stock</Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center mt-2">
                              {product.featured && (
                                <Badge variant="secondary" className="text-xs mr-2">Featured</Badge>
                              )}
                              {product.weedmapsId && (
                                <Badge variant="outline" className="text-xs">Weedmaps</Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <span className="material-icons text-4xl text-muted-foreground mb-2">
                    inventory_2
                  </span>
                  <p className="text-muted-foreground">No products found in this category</p>
                  <Button 
                    variant="outline" 
                    className="mt-4"
                    onClick={() => setShowAddProductDialog(true)}
                  >
                    Add Product
                  </Button>
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
        
        {/* Weedmaps Integration */}
        <div className="mt-6 bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-heading font-bold text-lg">Weedmaps Integration</h2>
            <img 
              src="https://weedmaps.com/favicon-32x32.png"
              alt="Weedmaps Logo" 
              className="h-6"
            />
          </div>
          <p className="text-sm text-neutral-dark/70 mb-4">
            Sync your inventory with Weedmaps to reach more customers and streamline your operations.
          </p>
          <Button className="w-full">Sync with Weedmaps</Button>
        </div>
      </main>
      
      {/* Add Product Dialog */}
      <Dialog open={showAddProductDialog} onOpenChange={setShowAddProductDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add New Product</DialogTitle>
          </DialogHeader>
          
          <Tabs defaultValue="manual" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="manual">Manual Entry</TabsTrigger>
              <TabsTrigger value="weedmaps">Import from Weedmaps</TabsTrigger>
            </TabsList>
            
            <TabsContent value="manual" className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-sm font-medium">Product Name</label>
                  <Input placeholder="Enter product name" className="mt-1" />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Category</label>
                  <Select>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="flower">Flower</SelectItem>
                      <SelectItem value="pre-rolls">Pre-Rolls</SelectItem>
                      <SelectItem value="edibles">Edibles</SelectItem>
                      <SelectItem value="concentrates">Concentrates</SelectItem>
                      <SelectItem value="vapes">Vapes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="text-sm font-medium">Strain</label>
                  <Select>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select strain" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="indica">Indica</SelectItem>
                      <SelectItem value="sativa">Sativa</SelectItem>
                      <SelectItem value="hybrid">Hybrid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="text-sm font-medium">Price ($)</label>
                  <Input type="number" placeholder="0.00" className="mt-1" />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Quantity</label>
                  <Input type="number" placeholder="0" className="mt-1" />
                </div>
                
                <div className="col-span-2">
                  <label className="text-sm font-medium">Description</label>
                  <textarea 
                    placeholder="Enter product description"
                    className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    rows={3}
                  ></textarea>
                </div>
                
                <div className="col-span-2">
                  <label className="text-sm font-medium">Image URL</label>
                  <Input placeholder="https://example.com/image.jpg" className="mt-1" />
                </div>
              </div>
              
              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" onClick={() => setShowAddProductDialog(false)}>
                  Cancel
                </Button>
                <Button>
                  Add Product
                </Button>
              </div>
            </TabsContent>
            
            <TabsContent value="weedmaps" className="space-y-4 pt-4">
              {isLoadingWeedmaps ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : (
                <>
                  <Input
                    type="search"
                    placeholder="Search Weedmaps products..."
                    className="mb-4"
                  />
                  
                  <div className="space-y-3 max-h-[400px] overflow-y-auto">
                    {(weedmapsMenu?.products || []).map((product: any) => (
                      <Card key={product.id} className="overflow-hidden cursor-pointer hover:shadow-sm">
                        <CardContent className="p-0">
                          <div className="flex">
                            <div className="bg-neutral-100 w-16 h-16 flex-shrink-0">
                              <img
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="p-3 flex-1">
                              <div className="flex justify-between">
                                <div>
                                  <h3 className="text-sm font-medium">{product.name}</h3>
                                  <p className="text-xs text-muted-foreground">{product.category} | {product.strain}</p>
                                </div>
                                <div className="text-right">
                                  <p className="font-bold text-sm">${product.price.toFixed(2)}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                  
                  <div className="flex justify-end space-x-2 pt-4">
                    <Button variant="outline" onClick={() => setShowAddProductDialog(false)}>
                      Cancel
                    </Button>
                    <Button disabled>
                      Import Selected
                    </Button>
                  </div>
                </>
              )}
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
      
      {/* View/Edit Product Dialog */}
      <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Product Details</DialogTitle>
          </DialogHeader>
          
          {selectedProduct && (
            <div className="space-y-4">
              <div className="flex items-start space-x-4">
                <div className="bg-neutral-100 w-24 h-24 rounded-md overflow-hidden flex-shrink-0">
                  <img
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                <div className="flex-1">
                  <h2 className="font-bold text-lg">{selectedProduct.name}</h2>
                  <div className="flex items-center space-x-2 mt-1">
                    <Badge>{selectedProduct.category}</Badge>
                    <Badge variant="outline">{selectedProduct.strain}</Badge>
                    {selectedProduct.featured && (
                      <Badge variant="secondary">Featured</Badge>
                    )}
                  </div>
                  <p className="mt-2 text-sm">{selectedProduct.description}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Price</p>
                  <p className="font-bold">${selectedProduct.price.toFixed(2)}</p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Stock</p>
                  <p className={`font-bold ${selectedProduct.quantity < 10 ? 'text-destructive' : ''}`}>
                    {selectedProduct.quantity} units
                  </p>
                </div>
                
                {selectedProduct.thcContent && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">THC Content</p>
                    <p className="font-bold">{selectedProduct.thcContent}%</p>
                  </div>
                )}
                
                {selectedProduct.cbdContent && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">CBD Content</p>
                    <p className="font-bold">{selectedProduct.cbdContent}%</p>
                  </div>
                )}
              </div>
              
              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline">Delete Product</Button>
                <Button variant="outline">Edit Product</Button>
                <Button>Update Stock</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
