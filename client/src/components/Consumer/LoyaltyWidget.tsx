import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  category?: string;
  requiredTier?: string;
  available: boolean;
}

interface LoyaltyTier {
  id: number;
  name: string;
  threshold: number;
  pointsMultiplier: number;
  birthdayBonus: number;
  discountPercent: number;
  freeDelivery: boolean;
  exclusiveProducts: boolean;
  earlyAccess: boolean;
  specialEvents: boolean;
}

export default function LoyaltyWidget() {
  const { user } = useAuth();
  const [showRewardsDialog, setShowRewardsDialog] = useState(false);
  
  // Fetch loyalty data
  const { data: loyaltyData, isLoading, refetch } = useQuery({
    queryKey: ['/api/loyalty/user'],
    staleTime: 60 * 1000, // 1 minute
  });
  
  // Fetch tiers and rewards
  const { data: tiersData } = useQuery({
    queryKey: ['/api/loyalty/tiers'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Find tier details based on user's current tier
  const getUserTierDetails = () => {
    if (!tiersData || !user) return null;
    const userTier = user.tier || "bronze";
    return tiersData.find((tier: LoyaltyTier) => tier.name === userTier) || null;
  };

  // Find next tier
  const getNextTier = () => {
    if (!tiersData || !user) return null;
    const userTier = user?.tier || "bronze";
    const tiers = ["bronze", "silver", "gold", "platinum"];
    const currentTierIndex = tiers.indexOf(userTier);
    if (currentTierIndex >= tiers.length - 1) return null; // Already at highest tier
    
    const nextTierName = tiers[currentTierIndex + 1];
    const nextTierDetails = tiersData.find((tier: LoyaltyTier) => tier.name === nextTierName);
    
    if (!nextTierDetails) return null;
    
    return {
      name: nextTierName,
      threshold: nextTierDetails.threshold,
      pointsToNextTier: Math.max(0, nextTierDetails.threshold - (user.lifetimePoints || 0))
    };
  };

  // Calculate points to next reward
  const getPointsProgress = () => {
    if (!user) return { pointsToNextReward: 0, nextRewardThreshold: 500 };
    const thresholds = [500, 1000, 2000, 5000];
    const userPoints = user.points || 0;
    
    // Find the next threshold
    const nextThreshold = thresholds.find(t => t > userPoints) || thresholds[thresholds.length - 1];
    
    return {
      pointsToNextReward: Math.max(0, nextThreshold - userPoints),
      nextRewardThreshold: nextThreshold
    };
  };

  // Placeholder loyalty data for when API data is loading
  const placeholderLoyaltyData = {
    points: user?.points || 0,
    tier: user?.tier || "bronze",
    lifetimePoints: user?.lifetimePoints || 0,
    tierDetails: getUserTierDetails(),
    nextTier: getNextTier(),
    ...getPointsProgress(),
    availableRewards: [
      {
        id: 1,
        title: "10% Off Next Order",
        description: "Get 10% off your next purchase",
        pointsRequired: 500,
        icon: "discount",
        category: "discount",
        available: (user?.points || 0) >= 500
      },
      {
        id: 2,
        title: "Free Pre-Roll",
        description: "Redeem for a free pre-roll with your next purchase",
        pointsRequired: 1000,
        icon: "spa",
        category: "product",
        available: (user?.points || 0) >= 1000
      },
      {
        id: 3,
        title: "Exclusive Merch",
        description: "GreenWave t-shirt or hat",
        pointsRequired: 2000,
        icon: "style",
        category: "product",
        requiredTier: "silver",
        available: (user?.points || 0) >= 2000 && (user?.tier === "silver" || user?.tier === "gold" || user?.tier === "platinum")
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
  
  // Calculate progress to next tier
  const tierProgressPercentage = loyalty.nextTier 
    ? Math.min(100, ((loyalty.lifetimePoints - loyalty.tierDetails?.threshold) / (loyalty.nextTier.threshold - loyalty.tierDetails?.threshold)) * 100)
    : 100;

  return (
    <section className="px-4 py-6">
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="font-heading font-bold text-lg">Loyalty Rewards</h2>
            <p className="text-neutral-dark/70 text-sm">Earn points with every purchase</p>
          </div>
          <Badge className="capitalize bg-primary/20 text-primary border-0 px-3 py-1.5">
            {loyalty.tier} tier
          </Badge>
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
        
        {/* Tier Display & Progress */}
        {loyalty.nextTier && (
          <div className="mb-4">
            <div className="flex justify-between items-center mb-1.5">
              <p className="text-sm font-medium">Progress to {loyalty.nextTier.name} tier</p>
              <p className="text-xs font-medium text-primary">
                {loyalty.nextTier.pointsToNextTier} points needed
              </p>
            </div>
            <Progress value={tierProgressPercentage} className="h-2" />
          </div>
        )}
        
        {/* Current Tier Benefits */}
        <div className="mb-4 bg-neutral-light rounded-lg p-3">
          <h3 className="font-medium text-sm mb-2">Your {loyalty.tier} Benefits</h3>
          <ul className="space-y-1 text-xs">
            <li className="flex items-center">
              <span className="material-icons text-primary text-sm mr-2">stars</span>
              {loyalty.tierDetails?.pointsMultiplier}x points multiplier
            </li>
            {loyalty.tierDetails?.discountPercent > 0 && (
              <li className="flex items-center">
                <span className="material-icons text-primary text-sm mr-2">discount</span>
                {loyalty.tierDetails.discountPercent}% discount on purchases
              </li>
            )}
            {loyalty.tierDetails?.birthdayBonus > 0 && (
              <li className="flex items-center">
                <span className="material-icons text-primary text-sm mr-2">cake</span>
                {loyalty.tierDetails.birthdayBonus} bonus points on birthday
              </li>
            )}
            {loyalty.tierDetails?.freeDelivery && (
              <li className="flex items-center">
                <span className="material-icons text-primary text-sm mr-2">local_shipping</span>
                Free delivery
              </li>
            )}
            {loyalty.tierDetails?.earlyAccess && (
              <li className="flex items-center">
                <span className="material-icons text-primary text-sm mr-2">schedule</span>
                Early access to new products
              </li>
            )}
            {loyalty.tierDetails?.exclusiveProducts && (
              <li className="flex items-center">
                <span className="material-icons text-primary text-sm mr-2">verified</span>
                Access to exclusive products
              </li>
            )}
            {loyalty.tierDetails?.specialEvents && (
              <li className="flex items-center">
                <span className="material-icons text-primary text-sm mr-2">event</span>
                VIP special events
              </li>
            )}
          </ul>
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
          {loyalty.availableRewards.slice(0, 3).map((reward) => (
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
          {loyalty.availableRewards.length > 3 && (
            <Button 
              variant="ghost" 
              className="w-full text-sm text-primary"
              onClick={() => setShowRewardsDialog(true)}
            >
              View all rewards
            </Button>
          )}
        </div>
      </div>
      
      {/* Rewards Dialog */}
      <Dialog open={showRewardsDialog} onOpenChange={setShowRewardsDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Loyalty Rewards</DialogTitle>
          </DialogHeader>
          
          <div className="py-4">
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="font-semibold">Your Points</h3>
                  <p className="text-sm text-muted-foreground">
                    <span className="capitalize">{loyalty.tier}</span> tier member • {loyalty.tierDetails?.pointsMultiplier}x multiplier
                  </p>
                </div>
                <span className="text-xl font-bold text-primary">{loyalty.points.toLocaleString()}</span>
              </div>
            </div>
            
            <Tabs defaultValue="available" className="mb-4">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="available">Available</TabsTrigger>
                <TabsTrigger value="all">All Rewards</TabsTrigger>
                <TabsTrigger value="benefits">Tier Benefits</TabsTrigger>
              </TabsList>
              
              <TabsContent value="available" className="mt-4 space-y-4">
                {loyalty.availableRewards.filter(r => r.available).length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No rewards available to redeem yet.</p>
                    <p className="text-sm mt-2">Keep earning points with purchases!</p>
                  </div>
                ) : (
                  loyalty.availableRewards.filter(r => r.available).map((reward) => (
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
                        variant="default"
                        size="sm"
                        onClick={() => {
                          handleClaimReward(reward.id);
                          setShowRewardsDialog(false);
                        }}
                      >
                        Redeem
                      </Button>
                    </div>
                  ))
                )}
              </TabsContent>
              
              <TabsContent value="all" className="mt-4 space-y-4">
                {loyalty.availableRewards.map((reward) => (
                  <div key={reward.id} className="flex items-center justify-between bg-neutral-light p-4 rounded-lg">
                    <div className="flex items-center">
                      <div className="h-10 w-10 rounded-full bg-secondary/20 flex items-center justify-center mr-3">
                        <span className="material-icons text-secondary">{reward.icon}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{reward.title}</p>
                          {reward.requiredTier && (
                            <Badge variant="outline" className="capitalize text-xs">
                              {reward.requiredTier}+
                            </Badge>
                          )}
                        </div>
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
              </TabsContent>
              
              <TabsContent value="benefits" className="mt-4">
                <div className="space-y-4">
                  {["bronze", "silver", "gold", "platinum"].map((tierName) => (
                    <div 
                      key={tierName}
                      className={`rounded-lg border p-4 ${loyalty.tier === tierName ? 'border-primary bg-primary/5' : ''}`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-bold capitalize">{tierName}</h3>
                        {loyalty.tier === tierName && (
                          <Badge variant="default" className="bg-primary">Current</Badge>
                        )}
                      </div>
                      
                      {tierName === "bronze" && (
                        <ul className="space-y-1 text-sm">
                          <li className="flex items-center">
                            <span className="material-icons text-primary text-sm mr-2">stars</span>
                            1x points multiplier
                          </li>
                          <li className="flex items-center">
                            <span className="material-icons text-primary text-sm mr-2">cake</span>
                            100 bonus points on birthday
                          </li>
                        </ul>
                      )}
                      
                      {tierName === "silver" && (
                        <ul className="space-y-1 text-sm">
                          <li className="flex items-center">
                            <span className="material-icons text-primary text-sm mr-2">stars</span>
                            1.2x points multiplier
                          </li>
                          <li className="flex items-center">
                            <span className="material-icons text-primary text-sm mr-2">discount</span>
                            5% discount on purchases
                          </li>
                          <li className="flex items-center">
                            <span className="material-icons text-primary text-sm mr-2">cake</span>
                            200 bonus points on birthday
                          </li>
                        </ul>
                      )}
                      
                      {tierName === "gold" && (
                        <ul className="space-y-1 text-sm">
                          <li className="flex items-center">
                            <span className="material-icons text-primary text-sm mr-2">stars</span>
                            1.5x points multiplier
                          </li>
                          <li className="flex items-center">
                            <span className="material-icons text-primary text-sm mr-2">discount</span>
                            10% discount on purchases
                          </li>
                          <li className="flex items-center">
                            <span className="material-icons text-primary text-sm mr-2">cake</span>
                            300 bonus points on birthday
                          </li>
                          <li className="flex items-center">
                            <span className="material-icons text-primary text-sm mr-2">local_shipping</span>
                            Free delivery
                          </li>
                          <li className="flex items-center">
                            <span className="material-icons text-primary text-sm mr-2">schedule</span>
                            Early access to new products
                          </li>
                        </ul>
                      )}
                      
                      {tierName === "platinum" && (
                        <ul className="space-y-1 text-sm">
                          <li className="flex items-center">
                            <span className="material-icons text-primary text-sm mr-2">stars</span>
                            2x points multiplier
                          </li>
                          <li className="flex items-center">
                            <span className="material-icons text-primary text-sm mr-2">discount</span>
                            15% discount on purchases
                          </li>
                          <li className="flex items-center">
                            <span className="material-icons text-primary text-sm mr-2">cake</span>
                            500 bonus points on birthday
                          </li>
                          <li className="flex items-center">
                            <span className="material-icons text-primary text-sm mr-2">local_shipping</span>
                            Free delivery
                          </li>
                          <li className="flex items-center">
                            <span className="material-icons text-primary text-sm mr-2">schedule</span>
                            Early access to new products
                          </li>
                          <li className="flex items-center">
                            <span className="material-icons text-primary text-sm mr-2">verified</span>
                            Access to exclusive products
                          </li>
                          <li className="flex items-center">
                            <span className="material-icons text-primary text-sm mr-2">event</span>
                            VIP special events
                          </li>
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
