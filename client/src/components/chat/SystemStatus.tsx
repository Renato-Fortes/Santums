import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Server, Circle, Shield, Cpu, Database } from "lucide-react";

interface HealthData {
  status: string;
  decentralization?: {
    ai: {
      localAI: boolean;
      openAI: boolean;
      preferredMode: 'decentralized' | 'centralized';
    };
    blockchain: boolean;
    storage: boolean;
    level: string;
  };
}

export default function SystemStatus() {
  const { data: healthData, isLoading } = useQuery<HealthData>({
    queryKey: ["/api/health"],
    refetchInterval: 30000, // Check every 30 seconds
    retry: false,
  });

  const isOnline = !isLoading && !!healthData;
  const decentralization = healthData?.decentralization;

  const StatusIndicator = ({ isOnline, label }: { isOnline: boolean; label: string }) => (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-2">
        <Circle 
          className={`w-2 h-2 ${isOnline ? 'text-secondary fill-secondary' : 'text-muted-foreground'}`}
        />
        <span className="text-sm text-foreground">{label}</span>
      </div>
      <Badge 
        variant={isOnline ? "default" : "secondary"}
        className={`text-xs ${isOnline ? 'bg-secondary/20 text-secondary' : 'bg-muted text-muted-foreground'}`}
      >
        {isOnline ? "Online" : "Offline"}
      </Badge>
    </div>
  );

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center space-x-2">
          <Shield className="text-blue-500" size={20} />
          <h3 className="text-lg font-semibold text-foreground">Decentralization Status</h3>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Cpu className="w-4 h-4" />
              <span className="text-sm text-foreground">AI Processing</span>
            </div>
            <Badge 
              variant={decentralization?.ai.preferredMode === 'decentralized' ? "default" : "secondary"}
              className={`text-xs ${decentralization?.ai.preferredMode === 'decentralized' 
                ? 'bg-secondary/20 text-secondary' 
                : 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-400'
              }`}
            >
              {decentralization?.ai.preferredMode === 'decentralized' ? 'Local AI' : 'OpenAI API'}
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Circle className="w-4 h-4" />
              <span className="text-sm text-foreground">Blockchain</span>
            </div>
            <Badge 
              variant={decentralization?.blockchain ? "default" : "secondary"}
              className={`text-xs ${decentralization?.blockchain 
                ? 'bg-secondary/20 text-secondary' 
                : 'bg-muted text-muted-foreground'
              }`}
            >
              {decentralization?.blockchain ? 'Ethereum' : 'Mock Mode'}
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Database className="w-4 h-4" />
              <span className="text-sm text-foreground">Data Storage</span>
            </div>
            <Badge 
              variant={decentralization?.storage ? "default" : "secondary"}
              className={`text-xs ${decentralization?.storage 
                ? 'bg-secondary/20 text-secondary' 
                : 'bg-muted text-muted-foreground'
              }`}
            >
              {decentralization?.storage ? 'IPFS' : 'In-Memory'}
            </Badge>
          </div>
        </div>
        
        {isOnline && decentralization && (
          <div className="mt-4 p-3 bg-accent/10 rounded-lg border border-accent/20">
            <div className="flex items-center space-x-2">
              <Shield className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-accent">{decentralization.level}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {decentralization.level === 'Fully Decentralized' 
                ? 'Running entirely on decentralized infrastructure'
                : 'Some components still use centralized services'
              }
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
