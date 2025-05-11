import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface LoyaltyReward {
  id: number;
  title: string;
  description: string;
  pointsRequired: number;
  icon: string;
  available: boolean;
}

export default function LoyaltyWidget() {
  const { user } = useAuth();
  const [showRewardsDialog, setShowRewardsDialog] = useState(false);
  
  // Fetch loyalty data
  const { data: loyaltyData, isLoading, refetch } = useQuery({
    queryKey: ['/api/loyalty/user'],
    staleTime: 60 * 1000, // 1 minute
  });
  
  // Placeholder loyalty data
  const placeholderLoyaltyData = {
    points: user?.loyaltyPoints || 1250,
    tier: "Silver",
    pointsToNextReward: 750,
    nextRewardThreshold: 1000,
    availableRewards: [
      {
        id: 1,
        title: "10% Off Next Order",
        description: "Get 10% off your next purchase",
        pointsRequired: 500,
        icon: "card_giftcard",
        available: true
      },
      {
        id: 2,
        title: "Free Pre-Roll",
        description: "Redeem for a free pre-roll with your next purchase",
        pointsRequired: 1000,
        icon: "card_giftcard",
        available: true
      },
      {
        id: 3,
        title: "Exclusive Merch",
        description: "GreenWave t-shirt or hat",
        pointsRequired: 2500,
        icon: "card_giftcard",
        available: false
      }
    ] as LoyaltyReward[]
  };
  
  const loyalty = loyaltyData || placeholderLoyaltyData;
  
  const handleClaimReward = async (rewardId: number) => {
    try {
      await fetch(`/api/loyalty/redeem/${rewardId}`, {
        method: 'POST',
        credentials: 'include'
      });
      refetch();
    } catch (error) {
      console.error("Failed to redeem reward:", error);
    }
  };
  
  const progressPercentage = (loyalty.pointsToNextReward / loyalty.nextRewardThreshold) * 100;
  
  return (
    <section className="px-4 py-6">
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="font-heading font-bold text-lg">Loyalty Rewards</h2>
            <p className="text-neutral-dark/70 text-sm">Earn points with every purchase</p>
          </div>
          <img 
            src="https://images.unsplash.com/photo-1589492477829-5e65395b66cc?ixlib=rb-4.0.3&auto=format&fit=crop&w=80&h=80" 
            alt="Loyalty program icon" 
            className="w-12 h-12 rounded-full object-cover" 
          />
        </div>
        
        {/* Points Display */}
        <div className="bg-neutral-light rounded-lg p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-neutral-dark/70">Your Points</p>
              <p className="text-2xl font-bold text-primary">{loyalty.points.toLocaleString()}</p>
            </div>
            <Button 
              className="bg-primary text-white text-sm font-medium px-3 py-1.5 h-9"
              onClick={() => setShowRewardsDialog(true)}
            >
              Redeem
            </Button>
          </div>
        </div>
        
        {/* Progress to Next Reward */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-1.5">
            <p className="text-sm font-medium">Progress to next reward</p>
            <p className="text-xs font-medium text-primary">
              {loyalty.pointsToNextReward}/{loyalty.nextRewardThreshold}
            </p>
          </div>
          <Progress value={progressPercentage} className="h-2" />
        </div>
        
        {/* Available Rewards */}
        <h3 className="font-medium text-sm mb-2">Available Rewards</h3>
        <div className="space-y-3">
          {loyalty.availableRewards.map((reward) => (
            <div key={reward.id} className="flex items-center justify-between bg-neutral-light p-3 rounded-lg">
              <div className="flex items-center">
                <span className="material-icons text-secondary mr-3">{reward.icon}</span>
                <div>
                  <p className="text-sm font-medium">{reward.title}</p>
                  <p className="text-xs text-neutral-dark/70">{reward.pointsRequired} points</p>
                </div>
              </div>
              <Button
                variant="ghost"
                className={reward.available ? "text-primary text-sm font-medium" : "text-neutral-dark/50 text-sm font-medium"}
                disabled={!reward.available}
                onClick={() => reward.available && handleClaimReward(reward.id)}
              >
                Claim
              </Button>
            </div>
          ))}
        </div>
      </div>
      
      {/* Rewards Dialog */}
      <Dialog open={showRewardsDialog} onOpenChange={setShowRewardsDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Loyalty Rewards</DialogTitle>
          </DialogHeader>
          
          <div className="py-4">
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold">Your Points</h3>
                <span className="text-lg font-bold text-primary">{loyalty.points.toLocaleString()}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                You are currently a {loyalty.tier} member. Earn more points with every purchase.
              </p>
            </div>
            
            <div className="space-y-4">
              {loyalty.availableRewards.map((reward) => (
                <div key={reward.id} className="flex items-center justify-between bg-neutral-light p-4 rounded-lg">
                  <div className="flex items-center">
                    <div className="h-10 w-10 rounded-full bg-secondary/20 flex items-center justify-center mr-3">
                      <span className="material-icons text-secondary">{reward.icon}</span>
                    </div>
                    <div>
                      <p className="font-medium">{reward.title}</p>
                      <p className="text-sm text-muted-foreground">{reward.description}</p>
                      <p className="text-sm font-semibold text-primary mt-1">{reward.pointsRequired} points</p>
                    </div>
                  </div>
                  <Button
                    variant={reward.available ? "default" : "outline"}
                    size="sm"
                    disabled={!reward.available}
                    onClick={() => {
                      reward.available && handleClaimReward(reward.id);
                      setShowRewardsDialog(false);
                    }}
                  >
                    {reward.available ? "Redeem" : "Not Available"}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
