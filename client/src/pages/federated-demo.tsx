import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { 
  Cpu, 
  HardDrive, 
  Wifi, 
  Clock, 
  Star, 
  Smartphone, 
  Monitor, 
  Zap,
  Users,
  Activity,
  CheckCircle,
  AlertCircle,
  Brain,
  Shield,
  Globe
} from "lucide-react";

interface DeviceCapabilities {
  deviceId: string;
  walletAddress: string;
  computePower: number;
  memoryAvailable: number;
  networkBandwidth: number;
  availability: number;
  specializations: string[];
}

interface FederatedTask {
  id: string;
  modelId: string;
  taskType: 'training' | 'validation' | 'inference';
  requiredDevices: number;
  rewardPerDevice: number;
  deadline: string;
  status: string;
}

interface NetworkStats {
  registeredDevices: number;
  activeTasks: number;
  completedTasks: number;
  totalComputePower: number;
  averageReputation: number;
}

export default function FederatedDemo() {
  const [deviceId, setDeviceId] = useState(() => `device_${Math.random().toString(36).substr(2, 9)}`);
  const [walletAddress, setWalletAddress] = useState("");
  const [isRegistered, setIsRegistered] = useState(false);
  const [selectedTask, setSelectedTask] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Device registration form state
  const [deviceForm, setDeviceForm] = useState({
    computePower: 100,
    memoryAvailable: 8,
    networkBandwidth: 50,
    availability: 16,
    specializations: [] as string[]
  });

  // Get network statistics
  const { data: networkStats } = useQuery<NetworkStats>({
    queryKey: ['/api/federated/network/stats'],
    refetchInterval: 5000
  });

  // Get available tasks for registered device
  const { data: availableTasks } = useQuery<{ availableTasks: FederatedTask[] }>({
    queryKey: ['/api/federated/devices', deviceId, 'tasks'],
    enabled: isRegistered,
    refetchInterval: 10000
  });

  // Device registration mutation
  const registerDeviceMutation = useMutation({
    mutationFn: async (deviceData: DeviceCapabilities) => {
      const response = await fetch('/api/federated/devices/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(deviceData)
      });
      if (!response.ok) throw new Error('Registration failed');
      return response.json();
    },
    onSuccess: () => {
      setIsRegistered(true);
      toast({
        title: "Device Registered Successfully",
        description: "Your device is now part of the federated learning network"
      });
      queryClient.invalidateQueries({ queryKey: ['/api/federated/network/stats'] });
    },
    onError: (error: any) => {
      toast({
        title: "Registration Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Model update submission mutation
  const submitUpdateMutation = useMutation({
    mutationFn: async (updateData: any) => {
      const response = await fetch('/api/federated/tasks/updates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      });
      if (!response.ok) throw new Error('Update submission failed');
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Model Update Submitted",
        description: `Task ${data.taskId} completed successfully`
      });
      queryClient.invalidateQueries({ queryKey: ['/api/federated/devices', deviceId, 'tasks'] });
    }
  });

  const handleRegisterDevice = () => {
    if (!walletAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
      toast({
        title: "Invalid Wallet Address",
        description: "Please enter a valid Ethereum wallet address",
        variant: "destructive"
      });
      return;
    }

    registerDeviceMutation.mutate({
      deviceId,
      walletAddress,
      ...deviceForm
    });
  };

  const handleTaskParticipation = (taskId: string) => {
    // Simulate model training and update submission
    const mockUpdate = {
      deviceId,
      taskId,
      modelParameters: {
        weights: [0.1, 0.2, 0.3],
        biases: [0.05, 0.02],
        layers: 3
      },
      performanceMetrics: {
        accuracy: 0.85 + Math.random() * 0.1,
        loss: Math.random() * 0.5,
        samples: Math.floor(Math.random() * 1000) + 500,
        computeTime: Math.floor(Math.random() * 300) + 60
      },
      signature: `sig_${Math.random().toString(36).substr(2, 16)}`
    };

    submitUpdateMutation.mutate(mockUpdate);
  };

  const getDeviceTypeIcon = () => {
    if (deviceForm.computePower > 500) return <Monitor className="h-5 w-5" />;
    return <Smartphone className="h-5 w-5" />;
  };

  const getComputePowerLevel = (power: number) => {
    if (power < 100) return { level: "Low", color: "bg-red-500" };
    if (power < 300) return { level: "Medium", color: "bg-yellow-500" };
    if (power < 500) return { level: "High", color: "bg-green-500" };
    return { level: "Very High", color: "bg-blue-500" };
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Federated Learning Network
        </h1>
        <p className="text-lg text-muted-foreground">
          Join the decentralized AI revolution - contribute your device's computing power and earn rewards
        </p>
        <div className="flex justify-center space-x-4">
          <Badge variant="secondary" className="text-sm">
            <Shield className="h-4 w-4 mr-1" />
            Privacy-First
          </Badge>
          <Badge variant="secondary" className="text-sm">
            <Globe className="h-4 w-4 mr-1" />
            Decentralized
          </Badge>
          <Badge variant="secondary" className="text-sm">
            <Brain className="h-4 w-4 mr-1" />
            AI-Powered
          </Badge>
        </div>
      </div>

      {/* Network Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Users className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{networkStats?.registeredDevices || 0}</p>
                <p className="text-sm text-muted-foreground">Registered Devices</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Activity className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{networkStats?.activeTasks || 0}</p>
                <p className="text-sm text-muted-foreground">Active Tasks</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-8 w-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">{networkStats?.completedTasks || 0}</p>
                <p className="text-sm text-muted-foreground">Completed Tasks</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Zap className="h-8 w-8 text-orange-600" />
              <div>
                <p className="text-2xl font-bold">{Math.round(networkStats?.totalComputePower || 0)}</p>
                <p className="text-sm text-muted-foreground">Total Compute Power</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="register" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="register">Device Registration</TabsTrigger>
          <TabsTrigger value="tasks" disabled={!isRegistered}>Available Tasks</TabsTrigger>
          <TabsTrigger value="architecture">Architecture</TabsTrigger>
        </TabsList>

        <TabsContent value="register" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                {getDeviceTypeIcon()}
                <span>Register Your Device</span>
              </CardTitle>
              <CardDescription>
                Join the federated learning network and start earning RWD tokens for contributing computing power
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="deviceId">Device ID</Label>
                    <Input
                      id="deviceId"
                      value={deviceId}
                      onChange={(e) => setDeviceId(e.target.value)}
                      placeholder="device_abc123"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="walletAddress">Ethereum Wallet Address</Label>
                    <Input
                      id="walletAddress"
                      value={walletAddress}
                      onChange={(e) => setWalletAddress(e.target.value)}
                      placeholder="0x742d35Cc6634C0532925a3b8D4..."
                    />
                  </div>

                  <div>
                    <Label>Specializations</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {['nlp', 'vision', 'audio', 'recommendation', 'classification'].map((spec) => (
                        <Badge
                          key={spec}
                          variant={deviceForm.specializations.includes(spec) ? "default" : "outline"}
                          className="cursor-pointer"
                          onClick={() => {
                            setDeviceForm(prev => ({
                              ...prev,
                              specializations: prev.specializations.includes(spec)
                                ? prev.specializations.filter(s => s !== spec)
                                : [...prev.specializations, spec]
                            }));
                          }}
                        >
                          {spec}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label className="flex items-center space-x-2">
                        <Cpu className="h-4 w-4" />
                        <span>Compute Power</span>
                      </Label>
                      <Badge variant="outline" className={getComputePowerLevel(deviceForm.computePower).color}>
                        {getComputePowerLevel(deviceForm.computePower).level}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <input
                        type="range"
                        min="10"
                        max="1000"
                        value={deviceForm.computePower}
                        onChange={(e) => setDeviceForm(prev => ({...prev, computePower: parseInt(e.target.value)}))}
                        className="w-full"
                      />
                      <p className="text-sm text-muted-foreground">{deviceForm.computePower} GFLOPS</p>
                    </div>
                  </div>

                  <div>
                    <Label className="flex items-center space-x-2 mb-2">
                      <HardDrive className="h-4 w-4" />
                      <span>Available Memory</span>
                    </Label>
                    <Select value={deviceForm.memoryAvailable.toString()} onValueChange={(value) => 
                      setDeviceForm(prev => ({...prev, memoryAvailable: parseInt(value)}))
                    }>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="2">2 GB</SelectItem>
                        <SelectItem value="4">4 GB</SelectItem>
                        <SelectItem value="8">8 GB</SelectItem>
                        <SelectItem value="16">16 GB</SelectItem>
                        <SelectItem value="32">32 GB</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="flex items-center space-x-2 mb-2">
                      <Wifi className="h-4 w-4" />
                      <span>Network Bandwidth</span>
                    </Label>
                    <div className="space-y-2">
                      <input
                        type="range"
                        min="1"
                        max="1000"
                        value={deviceForm.networkBandwidth}
                        onChange={(e) => setDeviceForm(prev => ({...prev, networkBandwidth: parseInt(e.target.value)}))}
                        className="w-full"
                      />
                      <p className="text-sm text-muted-foreground">{deviceForm.networkBandwidth} Mbps</p>
                    </div>
                  </div>

                  <div>
                    <Label className="flex items-center space-x-2 mb-2">
                      <Clock className="h-4 w-4" />
                      <span>Daily Availability</span>
                    </Label>
                    <div className="space-y-2">
                      <input
                        type="range"
                        min="1"
                        max="24"
                        value={deviceForm.availability}
                        onChange={(e) => setDeviceForm(prev => ({...prev, availability: parseInt(e.target.value)}))}
                        className="w-full"
                      />
                      <p className="text-sm text-muted-foreground">{deviceForm.availability} hours per day</p>
                    </div>
                  </div>
                </div>
              </div>

              <Button 
                onClick={handleRegisterDevice} 
                disabled={registerDeviceMutation.isPending || isRegistered}
                className="w-full"
                size="lg"
              >
                {registerDeviceMutation.isPending ? "Registering..." : 
                 isRegistered ? "Device Registered ✓" : "Register Device"}
              </Button>

              {isRegistered && (
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <p className="text-green-800 dark:text-green-200 font-medium">
                      Device successfully registered! You can now participate in federated learning tasks.
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tasks" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Available Federated Learning Tasks</CardTitle>
              <CardDescription>
                Participate in AI training tasks and earn RWD tokens based on your contribution quality
              </CardDescription>
            </CardHeader>
            <CardContent>
              {availableTasks?.availableTasks?.length ? (
                <div className="space-y-4">
                  {availableTasks.availableTasks.map((task) => (
                    <Card key={task.id} className="border-l-4 border-l-blue-500">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="space-y-2">
                            <div className="flex items-center space-x-2">
                              <Badge variant="outline">{task.taskType}</Badge>
                              <Badge variant="secondary">{task.status}</Badge>
                            </div>
                            <h3 className="font-semibold">Model ID: {task.modelId}</h3>
                            <p className="text-sm text-muted-foreground">
                              Reward: {task.rewardPerDevice} RWD tokens per device
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Required devices: {task.requiredDevices}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Deadline: {new Date(task.deadline).toLocaleString()}
                            </p>
                          </div>
                          <Button 
                            onClick={() => handleTaskParticipation(task.id)}
                            disabled={submitUpdateMutation.isPending}
                          >
                            {submitUpdateMutation.isPending ? "Training..." : "Participate"}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No tasks available for your device at the moment.</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Tasks will appear here when models need training or validation.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="architecture" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Decentralized AI Architecture</CardTitle>
              <CardDescription>
                Understanding how federated learning works in Santums
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Privacy-First Training</h3>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>Data never leaves your device</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>Only model updates are shared</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>Zero-knowledge proof verification</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>Compute-to-data framework</span>
                    </li>
                  </ul>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Token Economics</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Training Contribution:</span>
                      <span className="font-medium">10-25 RWD</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Model Validation:</span>
                      <span className="font-medium">5-15 RWD</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Quality Improvements:</span>
                      <span className="font-medium">20-100 RWD</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Uptime Rewards:</span>
                      <span className="font-medium">1-5 RWD/hour</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">How It Works</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="text-center p-4">
                    <div className="space-y-2">
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto">
                        <span className="text-blue-600 font-bold">1</span>
                      </div>
                      <h4 className="font-medium">Register Device</h4>
                      <p className="text-sm text-muted-foreground">
                        Register your device with capabilities and availability
                      </p>
                    </div>
                  </Card>
                  
                  <Card className="text-center p-4">
                    <div className="space-y-2">
                      <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto">
                        <span className="text-green-600 font-bold">2</span>
                      </div>
                      <h4 className="font-medium">Receive Tasks</h4>
                      <p className="text-sm text-muted-foreground">
                        Get assigned AI training or validation tasks
                      </p>
                    </div>
                  </Card>
                  
                  <Card className="text-center p-4">
                    <div className="space-y-2">
                      <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mx-auto">
                        <span className="text-purple-600 font-bold">3</span>
                      </div>
                      <h4 className="font-medium">Earn Rewards</h4>
                      <p className="text-sm text-muted-foreground">
                        Complete tasks and earn RWD tokens automatically
                      </p>
                    </div>
                  </Card>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-lg">
                <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
                  Inspired by Leading Frameworks
                </h4>
                <p className="text-blue-700 dark:text-blue-300 text-sm">
                  Our architecture combines the best of Bittensor's proof-of-intelligence, 
                  Fetch.ai's autonomous agents, SingularityNET's AI marketplace, and 
                  Ocean Protocol's privacy-preserving compute-to-data approach.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}