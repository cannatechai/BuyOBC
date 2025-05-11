import Layout from "@/components/Layout";
import LoaderShowcase from "@/components/LoaderShowcase";

export default function LoaderShowcasePage() {
  return (
    <Layout activeTab="shop">
      <div className="pt-4 px-4">
        <h1 className="text-2xl font-heading font-bold mb-4">Loading Animations</h1>
        <p className="text-sm text-neutral-dark/70 mb-6">
          Custom cannabis-themed loading animations that can be used throughout the application.
        </p>
        
        <LoaderShowcase />
      </div>
    </Layout>
  );
}