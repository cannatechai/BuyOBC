import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { LeafLoader } from "@/components/Loaders";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-6 pb-6">
          <div className="flex mb-4 gap-2 items-center">
            <AlertCircle className="h-8 w-8 text-red-500" />
            <h1 className="text-2xl font-bold text-gray-900">404 Page Not Found</h1>
          </div>

          <div className="flex justify-center my-8">
            <LeafLoader size="large" color="green-600" text="We're lost in the weeds..." />
          </div>

          <p className="mt-4 text-sm text-gray-600 text-center">
            We couldn't find the page you were looking for. It might have been moved or doesn't exist.
          </p>
          
          <div className="mt-6 flex justify-center">
            <Button asChild>
              <Link href="/">
                Return Home
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
