import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Gift, Zap, Shield, Award, Star, TrendingUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import axios from 'axios';

// Simulated data models 
type Tier = {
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
};

type LoyaltyReward = {
  id: number;
  title: string;
  description: string;
  pointsRequired: number;
  category: string;
  icon: string;
  requiredTier: string | null;
  imageUrl: string | null;
  limited: boolean | null;
  active: boolean;
};

type UserLoyalty = {
  id: number;
  userId: number;
  points: number;
  lifetimePoints: number;
  currentTier: string;
  createdAt: string;
  updatedAt: string;
};

type UserReward = {
  id: number;
  userId: number;
  rewardId: number;
  redeemed: boolean;
  redeemedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
};

// Mock User ID for development (in a real app, this would come from auth)
const MOCK_USER_ID = 1;

// API methods 
const getUserLoyalty = async (userId: number): Promise<UserLoyalty> => {
  try {
    const response = await axios.get(`/api/loyalty/user?userId=${userId}`);
    // Convert API response to match our component's expected format
    return {
      id: response.data.id || 1,
      userId: response.data.userId || MOCK_USER_ID,
      points: response.data.points || 750, 
      lifetimePoints: response.data.lifetimePoints || 2750,
      currentTier: response.data.tier || 'Silver',
      createdAt: response.data.createdAt || new Date().toISOString(),
      updatedAt: response.data.updatedAt || new Date().toISOString()
    };
  } catch (error) {
    // For development, return mock data if API fails
    console.error('Error fetching loyalty:', error);
    return {
      id: 1,
      userId: MOCK_USER_ID,
      points: 750, 
      lifetimePoints: 2750,
      currentTier: 'Silver',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }
};

const getLoyaltyTiers = async (): Promise<Tier[]> => {
  try {
    const response = await axios.get('/api/loyalty/tiers');
    return response.data;
  } catch (error) {
    // For development, return mock data if API fails
    console.error('Error fetching tiers:', error);
    return [
      {
        id: 1,
        name: 'Bronze',
        threshold: 0,
        pointsMultiplier: 1,
        birthdayBonus: 50,
        discountPercent: 5,
        freeDelivery: false,
        exclusiveProducts: false,
        earlyAccess: false,
        specialEvents: false
      },
      {
        id: 2,
        name: 'Silver',
        threshold: 1000,
        pointsMultiplier: 1.25,
        birthdayBonus: 100,
        discountPercent: 10,
        freeDelivery: true,
        exclusiveProducts: false,
        earlyAccess: false,
        specialEvents: false
      },
      {
        id: 3,
        name: 'Gold',
        threshold: 2500,
        pointsMultiplier: 1.5,
        birthdayBonus: 200,
        discountPercent: 15,
        freeDelivery: true,
        exclusiveProducts: true,
        earlyAccess: false,
        specialEvents: false
      },
      {
        id: 4,
        name: 'Platinum',
        threshold: 5000,
        pointsMultiplier: 2,
        birthdayBonus: 500,
        discountPercent: 20,
        freeDelivery: true,
        exclusiveProducts: true,
        earlyAccess: true,
        specialEvents: true
      }
    ];
  }
};

const getAvailableRewards = async (): Promise<LoyaltyReward[]> => {
  try {
    // Since there's no direct rewards endpoint, get them from the bronze tier (available to all)
    const response = await axios.get('/api/loyalty/tiers/bronze/rewards');
    // Ensure the response is an array
    if (response.data && Array.isArray(response.data)) {
      return response.data.map((reward: any) => ({
        id: reward.id,
        title: reward.name || reward.title,
        description: reward.description,
        pointsRequired: reward.pointsRequired,
        category: reward.category || 'Discount',
        icon: reward.icon || 'gift',
        requiredTier: reward.requiredTier,
        imageUrl: reward.imageUrl,
        limited: reward.limited,
        active: reward.active !== false
      }));
    } else {
      console.error('API returned non-array rewards:', response.data);
      // Return default rewards if API response is not an array
      return defaultRewards;
    }
  } catch (error) {
    // For development, return mock data if API fails
    console.error('Error fetching rewards:', error);
    return defaultRewards;
  }
};

// Define default rewards outside the function for reuse
const defaultRewards: LoyaltyReward[] = [
  {
    id: 1,
    title: '$5 Off Your Next Purchase',
    description: 'Get $5 off your next purchase of $25 or more',
    pointsRequired: 250,
    category: 'Discount',
    icon: 'dollar',
    requiredTier: null,
    imageUrl: null,
    limited: null,
    active: true
  },
  {
    id: 2,
    title: 'Free Pre-Roll',
    description: 'Receive a free pre-roll with your next purchase',
    pointsRequired: 400,
    category: 'Product',
    icon: 'gift',
    requiredTier: null,
    imageUrl: null,
    limited: null,
    active: true
  },
  {
    id: 3,
    title: '15% Off Concentrates',
    description: 'Save 15% on any concentrate product',
    pointsRequired: 600,
    category: 'Discount',
    icon: 'percent',
    requiredTier: 'Silver',
    imageUrl: null,
    limited: null,
    active: true
  },
  {
    id: 4,
    title: 'Limited Edition Merch',
    description: 'Exclusive Oklahoma\'s Best merchandise',
    pointsRequired: 1000,
    category: 'Merchandise',
    icon: 'star',
    requiredTier: 'Gold',
    imageUrl: null,
    limited: true,
    active: true
  },
  {
    id: 5,
    title: 'Private Shopping Experience',
    description: 'Book a private, after-hours shopping experience with a budtender',
    pointsRequired: 2000,
    category: 'Experience',
    icon: 'vip',
    requiredTier: 'Platinum',
    imageUrl: null,
    limited: true,
    active: true
  }
];

const getUserRewards = async (userId: number): Promise<UserReward[]> => {
  try {
    const response = await axios.get(`/api/loyalty/user/${userId}/rewards`);
    return response.data;
  } catch (error) {
    // For development, return empty array if API fails
    console.error('Error fetching user rewards:', error);
    return [];
  }
};

const redeemReward = async ({ userId, rewardId }: { userId: number, rewardId: number }): Promise<UserReward> => {
  try {
    const response = await axios.post(`/api/loyalty/redeem/${rewardId}`, { userId });
    return response.data;
  } catch (error) {
    console.error('Error redeeming reward:', error);
    throw new Error('Failed to redeem reward');
  }
};

// Component Implementation
export default function LoyaltyPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Queries
  const { data: loyalty } = useQuery({
    queryKey: ['loyalty', MOCK_USER_ID],
    queryFn: () => getUserLoyalty(MOCK_USER_ID)
  });
  
  const { data: tiers = [] } = useQuery({
    queryKey: ['loyalty', 'tiers'],
    queryFn: getLoyaltyTiers
  });
  
  const { data: rewards = [] } = useQuery({
    queryKey: ['loyalty', 'rewards'],
    queryFn: getAvailableRewards
  });
  
  const { data: userRewards = [] } = useQuery({
    queryKey: ['loyalty', 'user-rewards', MOCK_USER_ID],
    queryFn: () => getUserRewards(MOCK_USER_ID)
  });
  
  // Mutations
  const redeemMutation = useMutation({
    mutationFn: redeemReward,
    onSuccess: () => {
      toast({
        title: 'Reward Redeemed',
        description: 'Your reward has been successfully redeemed!',
      });
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['loyalty', MOCK_USER_ID] });
      queryClient.invalidateQueries({ queryKey: ['loyalty', 'user-rewards', MOCK_USER_ID] });
    },
    onError: (error) => {
      toast({
        title: 'Redemption Failed',
        description: 'There was a problem redeeming your reward. Please try again.',
        variant: 'destructive',
      });
      console.error('Error redeeming reward:', error);
    },
  });
  
  // Derived state
  const currentTier = tiers.find(tier => tier.name === loyalty?.currentTier) || tiers[0];
  const nextTier = tiers.find(tier => tier.threshold > (loyalty?.lifetimePoints || 0)) || tiers[tiers.length - 1];
  const isMaxTier = currentTier?.id === tiers[tiers.length - 1]?.id;
  
  // Calculate progress percentage to next tier
  const calculateProgress = () => {
    if (!loyalty) return 0;
    if (isMaxTier) return 100;
    
    const currentThreshold = currentTier?.threshold || 0;
    const nextThreshold = nextTier?.threshold || 1;
    const progress = ((loyalty.lifetimePoints - currentThreshold) / (nextThreshold - currentThreshold)) * 100;
    
    return Math.min(Math.max(progress, 0), 100);
  };
  
  const handleRedeemReward = (rewardId: number) => {
    if (!loyalty) return;
    
    const reward = rewards.find(r => r.id === rewardId);
    if (!reward) return;
    
    // Check if user has enough points
    if (loyalty.points < reward.pointsRequired) {
      toast({
        title: 'Not Enough Points',
        description: `You need ${reward.pointsRequired - loyalty.points} more points to redeem this reward.`,
        variant: 'destructive',
      });
      return;
    }
    
    // Check tier requirement
    if (reward.requiredTier && currentTier?.name !== reward.requiredTier) {
      toast({
        title: 'Tier Requirement',
        description: `This reward is only available to ${reward.requiredTier} tier members and above.`,
        variant: 'destructive',
      });
      return;
    }
    
    // Proceed with redemption
    redeemMutation.mutate({ userId: MOCK_USER_ID, rewardId });
  };
  
  // Helper function to get icon for benefit
  const getBenefitIcon = (benefit: string) => {
    switch (benefit) {
      case 'birthdayBonus':
        return <Gift className="h-5 w-5 text-yellow-500" />;
      case 'pointsMultiplier':
        return <TrendingUp className="h-5 w-5 text-blue-500" />;
      case 'discountPercent':
        return <Zap className="h-5 w-5 text-purple-500" />;
      case 'freeDelivery':
        return <Shield className="h-5 w-5 text-green-500" />;
      case 'exclusiveProducts':
        return <Star className="h-5 w-5 text-amber-500" />;
      case 'earlyAccess':
        return <Award className="h-5 w-5 text-red-500" />;
      default:
        return <Gift className="h-5 w-5" />;
    }
  };
  
  // Tier color mapping
  const getTierColor = (tierName: string) => {
    switch (tierName) {
      case 'Bronze': return 'bg-amber-700';
      case 'Silver': return 'bg-slate-400';
      case 'Gold': return 'bg-yellow-500';
      case 'Platinum': return 'bg-indigo-500';
      default: return 'bg-green-600';
    }
  };
  
  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">Loyalty Program</h1>
      
      {/* Membership Summary */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Your Membership</CardTitle>
          <CardDescription>
            Track your loyalty status and progress
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loyalty ? (
            <>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm font-medium">Current Tier</p>
                  <div className="flex items-center">
                    <Badge className={`mr-2 ${getTierColor(currentTier?.name || 'Bronze')}`}>
                      {currentTier?.name}
                    </Badge>
                    <span className="text-xl font-semibold">{loyalty.points} points</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">Lifetime Points</p>
                  <p className="text-xl font-semibold">{loyalty.lifetimePoints}</p>
                </div>
              </div>
              
              {!isMaxTier && (
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span>{currentTier?.name}</span>
                    <span>{nextTier?.name}</span>
                  </div>
                  <Progress value={calculateProgress()} className="h-2" />
                  <p className="text-sm text-gray-500 mt-1">
                    {isMaxTier 
                      ? 'You\'ve reached the highest tier!' 
                      : `${nextTier?.threshold - loyalty.lifetimePoints} more points to reach ${nextTier?.name}`}
                  </p>
                </div>
              )}
              
              <div className="mt-6">
                <h3 className="font-semibold mb-3">Your Current Benefits</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="flex items-center">
                    {getBenefitIcon('pointsMultiplier')}
                    <span className="ml-2">{currentTier?.pointsMultiplier}x Points on Purchases</span>
                  </div>
                  <div className="flex items-center">
                    {getBenefitIcon('discountPercent')}
                    <span className="ml-2">{currentTier?.discountPercent}% Everyday Discount</span>
                  </div>
                  <div className="flex items-center">
                    {getBenefitIcon('birthdayBonus')}
                    <span className="ml-2">{currentTier?.birthdayBonus} Birthday Bonus Points</span>
                  </div>
                  {currentTier?.freeDelivery && (
                    <div className="flex items-center">
                      {getBenefitIcon('freeDelivery')}
                      <span className="ml-2">Free Delivery</span>
                    </div>
                  )}
                  {currentTier?.exclusiveProducts && (
                    <div className="flex items-center">
                      {getBenefitIcon('exclusiveProducts')}
                      <span className="ml-2">Access to Exclusive Products</span>
                    </div>
                  )}
                  {currentTier?.earlyAccess && (
                    <div className="flex items-center">
                      {getBenefitIcon('earlyAccess')}
                      <span className="ml-2">Early Access to New Products</span>
                    </div>
                  )}
                  {currentTier?.specialEvents && (
                    <div className="flex items-center">
                      {getBenefitIcon('specialEvents')}
                      <span className="ml-2">Exclusive Event Invitations</span>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-6">
              <p>Loading your loyalty information...</p>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Available Rewards */}
      <h2 className="text-xl font-bold mb-4">Available Rewards</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {rewards && rewards.length > 0 ? (
          rewards.map(reward => {
            const isRedeemable = loyalty && 
                                loyalty.points >= reward.pointsRequired && 
                                (!reward.requiredTier || currentTier?.name === reward.requiredTier);
            
            return (
              <Card key={reward.id} className={`overflow-hidden ${!isRedeemable ? 'opacity-75' : ''}`}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{reward.title}</CardTitle>
                    <Badge>{reward.pointsRequired} pts</Badge>
                  </div>
                  <CardDescription>{reward.description}</CardDescription>
                </CardHeader>
                <CardContent className="pb-2">
                  {reward.requiredTier && (
                    <Badge variant="outline" className="mb-2">
                      {reward.requiredTier}+ Tier Required
                    </Badge>
                  )}
                </CardContent>
                <CardFooter>
                  <Button 
                    onClick={() => handleRedeemReward(reward.id)} 
                    disabled={!isRedeemable || redeemMutation.isPending}
                    className="w-full"
                  >
                    {redeemMutation.isPending && redeemMutation.variables?.rewardId === reward.id ? (
                      <span className="flex items-center">
                        <div className="w-4 h-4 border-2 border-current border-t-transparent animate-spin rounded-full mr-2"></div>
                        Redeeming...
                      </span>
                    ) : (
                      'Redeem Reward'
                    )}
                  </Button>
                </CardFooter>
              </Card>
            );
          })
        ) : (
          <div className="col-span-3 text-center py-8">
            <p className="text-gray-500">Loading rewards or no rewards available...</p>
          </div>
        )}
      </div>
      
      {/* Tier Comparison */}
      <h2 className="text-xl font-bold mb-4">Loyalty Tiers</h2>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse mb-8">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-3 text-left">Benefit</th>
              {tiers.map(tier => (
                <th key={tier.id} className="p-3 text-center">
                  <Badge className={`${getTierColor(tier.name)}`}>
                    {tier.name}
                  </Badge>
                  <div className="text-xs mt-1">{tier.threshold}+ points</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-b">
              <td className="p-3 font-medium">Points Multiplier</td>
              {tiers.map(tier => (
                <td key={tier.id} className="p-3 text-center">{tier.pointsMultiplier}x</td>
              ))}
            </tr>
            <tr className="border-b">
              <td className="p-3 font-medium">Discount</td>
              {tiers.map(tier => (
                <td key={tier.id} className="p-3 text-center">{tier.discountPercent}%</td>
              ))}
            </tr>
            <tr className="border-b">
              <td className="p-3 font-medium">Birthday Bonus</td>
              {tiers.map(tier => (
                <td key={tier.id} className="p-3 text-center">{tier.birthdayBonus} pts</td>
              ))}
            </tr>
            <tr className="border-b">
              <td className="p-3 font-medium">Free Delivery</td>
              {tiers.map(tier => (
                <td key={tier.id} className="p-3 text-center">
                  {tier.freeDelivery ? '✓' : '–'}
                </td>
              ))}
            </tr>
            <tr className="border-b">
              <td className="p-3 font-medium">Exclusive Products</td>
              {tiers.map(tier => (
                <td key={tier.id} className="p-3 text-center">
                  {tier.exclusiveProducts ? '✓' : '–'}
                </td>
              ))}
            </tr>
            <tr className="border-b">
              <td className="p-3 font-medium">Early Access</td>
              {tiers.map(tier => (
                <td key={tier.id} className="p-3 text-center">
                  {tier.earlyAccess ? '✓' : '–'}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-3 font-medium">Special Events</td>
              {tiers.map(tier => (
                <td key={tier.id} className="p-3 text-center">
                  {tier.specialEvents ? '✓' : '–'}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}