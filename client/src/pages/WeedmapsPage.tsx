import Layout from "@/components/Layout";
import WeedmapsMenu from "@/components/Consumer/WeedmapsMenu";

export default function WeedmapsPage() {
  return (
    <Layout activeTab="shop">
      <div className="pt-4 px-4">
        <h1 className="text-2xl font-heading font-bold mb-4">Our Complete Menu</h1>
        <p className="text-sm text-neutral-dark/70 mb-6">
          Browse our full catalog of products powered by Weedmaps. You can filter by category, 
          search for specific items, and see detailed product information.
        </p>
        
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <WeedmapsMenu className="min-h-[600px]" />
        </div>
      </div>
    </Layout>
  );
}