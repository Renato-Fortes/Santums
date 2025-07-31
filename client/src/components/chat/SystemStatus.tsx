import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Server, Circle } from "lucide-react";

export default function SystemStatus() {
  const { data: healthData, isLoading } = useQuery({
    queryKey: ["/api/health"],
    refetchInterval: 30000, // Check every 30 seconds
    retry: false,
  });

  const isOnline = !isLoading && !!healthData;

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
          <Server className="text-blue-500" size={20} />
          <h3 className="text-lg font-semibold text-foreground">System Status</h3>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-3">
          <StatusIndicator isOnline={isOnline} label="AI Service" />
          <StatusIndicator isOnline={isOnline} label="Blockchain" />
          <StatusIndicator isOnline={isOnline} label="Token Contract" />
        </div>
        
        {isOnline && (
          <div className="mt-4 p-3 bg-secondary/10 rounded-lg border border-secondary/20">
            <div className="flex items-center space-x-2">
              <Circle className="w-2 h-2 text-secondary fill-secondary" />
              <span className="text-sm font-medium text-secondary">All systems operational</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
