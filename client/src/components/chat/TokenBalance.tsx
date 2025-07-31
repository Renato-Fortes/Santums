import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Coins, RefreshCw } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

interface TokenBalanceProps {
  walletAddress: string;
}

interface BalanceData {
  balance: string;
  sessionEarnings: number;
  totalQuestions: number;
}

export default function TokenBalance({ walletAddress }: TokenBalanceProps) {
  const queryClient = useQueryClient();

  const { data: balanceData, isLoading, refetch } = useQuery<BalanceData>({
    queryKey: ["/api/balance", walletAddress],
    enabled: !!walletAddress,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const handleRefresh = () => {
    refetch();
  };

  if (!walletAddress) {
    return (
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Coins className="text-secondary" size={20} />
              <h3 className="text-lg font-semibold text-foreground">RWD Balance</h3>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-muted-foreground">Set up your wallet to see balance</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Coins className="text-secondary" size={20} />
            <h3 className="text-lg font-semibold text-foreground">RWD Balance</h3>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading}
            className="text-primary hover:text-primary/80"
          >
            <RefreshCw className={`mr-1 ${isLoading ? 'animate-spin' : ''}`} size={12} />
            Refresh
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="text-center py-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-secondary to-secondary/80 rounded-full mb-3">
            <Coins className="text-secondary-foreground" size={24} />
          </div>
          
          <div className="space-y-1">
            {isLoading ? (
              <Skeleton className="h-8 w-24 mx-auto" />
            ) : (
              <p className="text-3xl font-bold text-foreground">
                {parseFloat(balanceData?.balance || "0").toFixed(1)}
              </p>
            )}
            <p className="text-sm text-muted-foreground">RWD Tokens</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
          <div className="text-center">
            <p className="text-sm text-muted-foreground">This Session</p>
            {isLoading ? (
              <Skeleton className="h-6 w-8 mx-auto mt-1" />
            ) : (
              <p className="text-lg font-semibold text-secondary">
                +{balanceData?.sessionEarnings || 0}
              </p>
            )}
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Questions Asked</p>
            {isLoading ? (
              <Skeleton className="h-6 w-8 mx-auto mt-1" />
            ) : (
              <p className="text-lg font-semibold text-primary">
                {balanceData?.totalQuestions || 0}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
