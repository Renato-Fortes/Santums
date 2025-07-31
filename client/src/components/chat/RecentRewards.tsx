import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { History, Plus, ArrowRight, ExternalLink } from "lucide-react";

interface RecentRewardsProps {
  walletAddress: string;
}

interface Reward {
  id: string;
  amount: string;
  status: string;
  transactionHash?: string;
  createdAt: string;
}

interface RewardsData {
  rewards: Reward[];
}

export default function RecentRewards({ walletAddress }: RecentRewardsProps) {
  const { data: rewardsData, isLoading } = useQuery<RewardsData>({
    queryKey: ["/api/rewards", walletAddress],
    enabled: !!walletAddress,
    refetchInterval: 15000, // Refresh every 15 seconds
  });

  const formatTimestamp = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hours ago`;
    return date.toLocaleDateString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-secondary/20 text-secondary";
      case "pending":
        return "bg-yellow-500/20 text-yellow-700 dark:text-yellow-400";
      case "failed":
        return "bg-destructive/20 text-destructive";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const truncateHash = (hash: string) => {
    if (!hash) return "";
    return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
  };

  const openEtherscan = (hash: string) => {
    window.open(`https://goerli.etherscan.io/tx/${hash}`, '_blank');
  };

  if (!walletAddress) {
    return (
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center space-x-2">
            <History className="text-amber-500" size={20} />
            <h3 className="text-lg font-semibold text-foreground">Recent Rewards</h3>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-muted-foreground">Set up your wallet to see rewards</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center space-x-2">
          <History className="text-amber-500" size={20} />
          <h3 className="text-lg font-semibold text-foreground">Recent Rewards</h3>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-3">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-secondary/5 rounded-lg border">
                <div className="flex items-center space-x-3">
                  <Skeleton className="w-8 h-8 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                </div>
                <div className="text-right space-y-2">
                  <Skeleton className="h-4 w-12" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
            ))
          ) : rewardsData?.rewards.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No rewards yet. Start asking questions!</p>
            </div>
          ) : (
            rewardsData?.rewards.slice(0, 5).map((reward) => (
              <div 
                key={reward.id} 
                className="flex items-center justify-between p-3 bg-secondary/5 rounded-lg border border-secondary/20"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
                    <Plus className="text-secondary-foreground" size={12} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Question Reward</p>
                    <div className="flex items-center space-x-2">
                      <p className="text-xs text-muted-foreground">
                        {formatTimestamp(reward.createdAt)}
                      </p>
                      <Badge 
                        variant="secondary" 
                        className={`text-xs ${getStatusColor(reward.status)}`}
                      >
                        {reward.status}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-secondary">+{reward.amount} RWD</p>
                  {reward.transactionHash && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs text-muted-foreground hover:text-foreground p-0 h-auto"
                      onClick={() => openEtherscan(reward.transactionHash!)}
                    >
                      {truncateHash(reward.transactionHash)}
                      <ExternalLink size={10} className="ml-1" />
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
          
          {rewardsData?.rewards && rewardsData.rewards.length > 5 && (
            <Button 
              variant="ghost" 
              className="w-full text-primary hover:text-primary/80 py-2"
            >
              View All Rewards
              <ArrowRight size={12} className="ml-1" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
