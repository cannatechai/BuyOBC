import { LeafLoader, BudLoader, SmokeLoader } from './Loaders';

interface LoaderShowcaseProps {
  className?: string;
}

export default function LoaderShowcase({ className = '' }: LoaderShowcaseProps) {
  return (
    <div className={`flex flex-col gap-12 items-center justify-center py-6 ${className}`}>
      <div className="w-full max-w-4xl bg-white rounded-xl shadow-md p-6">
        <h2 className="text-2xl font-heading font-bold mb-6 text-center">Loading Animations</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col items-center">
            <h3 className="text-lg font-medium mb-4">Leaf Loader</h3>
            <div className="bg-neutral-50 rounded-lg p-8 flex items-center justify-center w-full h-60">
              <LeafLoader size="large" color="green-600" text="Loading..." />
            </div>
          </div>
          
          <div className="flex flex-col items-center">
            <h3 className="text-lg font-medium mb-4">Bud Loader</h3>
            <div className="bg-neutral-50 rounded-lg p-8 flex items-center justify-center w-full h-60">
              <BudLoader size="large" color="green-600" text="Loading..." />
            </div>
          </div>
          
          <div className="flex flex-col items-center">
            <h3 className="text-lg font-medium mb-4">Smoke Loader</h3>
            <div className="bg-neutral-50 rounded-lg p-8 flex items-center justify-center w-full h-60">
              <SmokeLoader size="large" color="green-600" text="Loading..." />
            </div>
          </div>
        </div>
        
        <div className="mt-12">
          <h3 className="text-lg font-medium mb-4 text-center">Different Sizes</h3>
          <div className="flex flex-wrap gap-8 justify-center">
            <div className="flex flex-col items-center">
              <p className="text-sm mb-2">Small</p>
              <LeafLoader size="small" color="green-600" text="" />
            </div>
            
            <div className="flex flex-col items-center">
              <p className="text-sm mb-2">Medium</p>
              <LeafLoader size="medium" color="green-600" text="" />
            </div>
            
            <div className="flex flex-col items-center">
              <p className="text-sm mb-2">Large</p>
              <LeafLoader size="large" color="green-600" text="" />
            </div>
          </div>
        </div>
        
        <div className="mt-12">
          <h3 className="text-lg font-medium mb-4 text-center">Different Colors</h3>
          <div className="flex flex-wrap gap-8 justify-center">
            <div className="flex flex-col items-center">
              <p className="text-sm mb-2">Green</p>
              <BudLoader size="medium" color="green-600" text="" />
            </div>
            
            <div className="flex flex-col items-center">
              <p className="text-sm mb-2">Purple</p>
              <BudLoader size="medium" color="purple-600" text="" />
            </div>
            
            <div className="flex flex-col items-center">
              <p className="text-sm mb-2">Blue</p>
              <BudLoader size="medium" color="blue-600" text="" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}