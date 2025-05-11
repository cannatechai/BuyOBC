import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
  DialogTrigger
} from "@/components/ui/dialog";
import { useState } from "react";

interface QuickAction {
  id: string;
  title: string;
  icon: string;
  dialog?: {
    title: string;
    content: React.ReactNode;
  };
  action?: () => void;
}

export default function QuickActions() {
  const [activeDialog, setActiveDialog] = useState<string | null>(null);
  
  const handleAction = (action: QuickAction) => {
    if (action.dialog) {
      setActiveDialog(action.id);
    } else if (action.action) {
      action.action();
    }
  };
  
  const quickActions: QuickAction[] = [
    {
      id: "add-product",
      title: "Add New Product",
      icon: "add_circle",
      dialog: {
        title: "Add New Product",
        content: (
          <div className="py-4">
            <p className="text-center text-lg text-muted-foreground">
              This feature would open a product creation form
            </p>
          </div>
        )
      }
    },
    {
      id: "create-promotion",
      title: "Create Promotion",
      icon: "local_offer",
      dialog: {
        title: "Create Promotion",
        content: (
          <div className="py-4">
            <p className="text-center text-lg text-muted-foreground">
              This feature would open a promotion creation form
            </p>
          </div>
        )
      }
    },
    {
      id: "export-reports",
      title: "Export Reports",
      icon: "download",
      dialog: {
        title: "Export Reports",
        content: (
          <div className="py-4">
            <p className="text-center text-lg text-muted-foreground">
              This feature would allow exporting analytics reports
            </p>
          </div>
        )
      }
    },
    {
      id: "manage-staff",
      title: "Manage Staff",
      icon: "people",
      dialog: {
        title: "Manage Staff",
        content: (
          <div className="py-4">
            <p className="text-center text-lg text-muted-foreground">
              This feature would open staff management interface
            </p>
          </div>
        )
      }
    }
  ];
  
  return (
    <section>
      <h2 className="font-heading font-bold text-lg mb-3">Quick Actions</h2>
      
      <div className="grid grid-cols-2 gap-3">
        {quickActions.map((action) => (
          <Dialog 
            key={action.id}
            open={activeDialog === action.id} 
            onOpenChange={(open) => {
              if (!open) setActiveDialog(null);
            }}
          >
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="bg-white h-auto rounded-xl shadow-sm p-4 flex flex-col items-center justify-center text-center w-full"
                onClick={() => handleAction(action)}
              >
                <span className="material-icons text-primary text-2xl mb-2">{action.icon}</span>
                <p className="font-medium text-sm">{action.title}</p>
              </Button>
            </DialogTrigger>
            
            {action.dialog && (
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{action.dialog.title}</DialogTitle>
                </DialogHeader>
                {action.dialog.content}
              </DialogContent>
            )}
          </Dialog>
        ))}
      </div>
    </section>
  );
}
