import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Upload, Brain, Star, Download, Coins, Database, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/navigation/Navbar";
import type { AiModel, TrainingContribution } from "@shared/schema";

export default function MarketplacePage() {
  const [walletAddress, setWalletAddress] = useState("");
  const { toast } = useToast();

  // Fetch AI models from marketplace
  const { data: models = [], isLoading: modelsLoading } = useQuery<AiModel[]>({
    queryKey: ["/api/models"],
    enabled: false, // Will be enabled when backend is ready
  });

  // Fetch user's contributions
  const { data: contributions = [], isLoading: contributionsLoading } = useQuery<TrainingContribution[]>({
    queryKey: ["/api/contributions", walletAddress],
    enabled: !!walletAddress,
  });

  const handleWalletConnect = () => {
    if (!walletAddress) {
      toast({
        title: "Wallet Required",
        description: "Please enter your wallet address to participate in the marketplace",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Wallet Connected",
      description: `Connected to ${walletAddress.slice(0, 8)}...${walletAddress.slice(-6)}`,
    });
  };

  const ModelCard = ({ model }: { model: any }) => (
    <Card className="hover:shadow-lg transition-all hover:scale-102 cyber-border group">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg group-hover:text-primary transition-colors">{model.name}</CardTitle>
            <p className="text-sm text-muted-foreground">{model.description}</p>
          </div>
          <Badge variant="secondary" className="border-primary/30 text-primary">{model.category}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1">
              <Download className="w-4 h-4 text-primary" />
              <span className="text-primary font-medium">{model.downloadCount}</span> downloads
            </span>
            <span className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-accent text-accent" />
              {model.rating}/5
            </span>
          </div>
          
          <div className="text-xs text-muted-foreground">
            Created by {model.creatorAddress?.slice(0, 8)}...{model.creatorAddress?.slice(-6)}
          </div>
          
          <div className="flex gap-2">
            <Link href={`/chat?model=${model.id}`}>
              <Button size="sm" variant="outline" className="flex-1 border-primary/30 hover:bg-primary/10 hover:text-primary transition-all">
                <Brain className="w-4 h-4 mr-1" />
                Use Model
              </Button>
            </Link>
            <Link href="/contribute">
              <Button size="sm" className="flex-1 gradient-bg border-0 text-white hover:opacity-90 transition-all">
                <Zap className="w-4 h-4 mr-1" />
                Train & Earn
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      {/* Hero Section with Background */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-accent/5 to-transparent"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(72,111,196,0.1),transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(255,205,86,0.08),transparent_50%)]"></div>
        
        <div className="relative container mx-auto p-6">
          {/* Header */}
          <div className="mb-8 text-center py-12">
            <h1 className="text-4xl font-bold text-foreground mb-2">
              Santums AI Marketplace
            </h1>
            <p className="text-muted-foreground text-lg">
              Upload, train, and improve AI models. Earn tokens for every contribution.
            </p>
            <div className="mt-4 flex justify-center">
              <Badge variant="outline" className="text-sm border-primary/30 text-primary bg-background/50 backdrop-blur-sm">
                🚀 Next-Generation Decentralized AI
              </Badge>
            </div>
          </div>

          {/* Wallet Connection */}
          <Card className="mb-6 cyber-border bg-background/80 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex gap-3 items-center">
                <Input
                  placeholder="Enter your wallet address (0x...)"
                  value={walletAddress}
                  onChange={(e) => setWalletAddress(e.target.value)}
                  className="flex-1 border-primary/20 focus:border-primary transition-colors bg-background/90"
                />
                <Button onClick={handleWalletConnect} className="gradient-bg border-0 text-white hover:opacity-90 transition-all">
                  Connect Wallet
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 pb-6">

        <Tabs defaultValue="marketplace" className="w-full">
          <TabsList className="grid w-full grid-cols-4 glass-effect border-primary/20">
            <TabsTrigger value="marketplace" className="bg-[#e0e0e0f6] text-[#000000] text-left data-[state=active]:gradient-bg data-[state=active]:text-white">Marketplace</TabsTrigger>
            <TabsTrigger value="upload" className="bg-[#e0e0e0f6] text-[#000000] text-left data-[state=active]:gradient-bg data-[state=active]:text-white">Upload Model</TabsTrigger>
            <TabsTrigger value="train" className="bg-[#e0e0e0f6] text-[#000000] text-left data-[state=active]:gradient-bg data-[state=active]:text-white">Training Hub</TabsTrigger>
            <TabsTrigger value="rewards" className="bg-[#e0e0e0f6] text-[#000000] text-left data-[state=active]:gradient-bg data-[state=active]:text-white">My Rewards</TabsTrigger>
          </TabsList>

          <TabsContent value="marketplace" className="bg-card border rounded-lg p-6 mt-6 space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-foreground">Available AI Models</h2>
              <Badge variant="outline" className="text-sm">
                3 models available
              </Badge>
            </div>

            {/* Demo Models */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  name: "CodeAssist Pro",
                  description: "Advanced code generation and debugging model",
                  category: "Code",
                  downloadCount: 1250,
                  rating: 4.8,
                  creatorAddress: "0x742d35Cc6634C0532925a3b8D404fAdB6bB74F5C"
                },
                {
                  name: "TextCraft GPT",
                  description: "Fine-tuned text generation for creative writing",
                  category: "Text",
                  downloadCount: 890,
                  rating: 4.6,
                  creatorAddress: "0x9876543210abcdef1234567890abcdef12345678"
                },
                {
                  name: "DataMiner AI",
                  description: "Specialized model for data analysis and insights",
                  category: "Analysis",
                  downloadCount: 654,
                  rating: 4.9,
                  creatorAddress: "0xabcdef1234567890abcdef1234567890abcdef12"
                }
              ].map((model, index) => (
                <ModelCard key={index} model={model} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="upload" className="bg-card border rounded-lg p-6 mt-6 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Upload New AI Model
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Share your AI model with the community and earn 50 RWD tokens
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                  <Database className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground mb-2">
                    Drag and drop your model files here
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Supports .pkl, .pt, .safetensors, .onnx files
                  </p>
                  <Button variant="outline" className="mt-4">
                    Browse Files
                  </Button>
                </div>
                
                <div className="space-y-3">
                  <Input placeholder="Model name" />
                  <Input placeholder="Description" />
                  <Input placeholder="Category (text, image, code, etc.)" />
                </div>
                
                <Link href="/upload-model">
                  <Button className="w-full" disabled={!walletAddress}>
                    <Coins className="w-4 h-4 mr-2" />
                    Upload & Earn 50 RWD
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="train" className="bg-card border rounded-lg p-6 mt-6 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="w-5 h-5" />
                  Training Opportunities
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Contribute training data and improvements to earn tokens
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      model: "CodeAssist Pro",
                      task: "Code debugging examples needed",
                      reward: "25 RWD per contribution",
                      status: "Active"
                    },
                    {
                      model: "TextCraft GPT",
                      task: "Creative writing samples",
                      reward: "15 RWD per contribution",
                      status: "Active"
                    }
                  ].map((opportunity, index) => (
                    <div key={index} className="border rounded-lg p-4 space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium">{opportunity.model}</h4>
                          <p className="text-sm text-muted-foreground">{opportunity.task}</p>
                        </div>
                        <Badge variant="secondary">{opportunity.status}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-secondary">
                          {opportunity.reward}
                        </span>
                        <Link href="/contribute">
                          <Button size="sm">Contribute</Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rewards" className="bg-card border rounded-lg p-6 mt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Total Earned</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-secondary">0 RWD</div>
                  <p className="text-sm text-muted-foreground">Lifetime earnings</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Models Uploaded</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">0</div>
                  <p className="text-sm text-muted-foreground">AI models shared</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Contributions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">0</div>
                  <p className="text-sm text-muted-foreground">Training contributions</p>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  {walletAddress 
                    ? "No activity yet. Start by uploading a model or contributing to training!"
                    : "Connect your wallet to see your activity history"
                  }
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}