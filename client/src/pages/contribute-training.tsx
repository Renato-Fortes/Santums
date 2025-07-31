import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { 
  Upload, 
  Database, 
  Brain, 
  CheckCircle, 
  AlertCircle,
  Folder,
  ArrowLeft,
  Coins,
  Shield,
  FileText,
  Zap,
  Users,
  Target
} from "lucide-react";

interface TrainingContribution {
  modelId: string;
  dataFile: File | null;
  dataType: string;
  description: string;
  walletAddress: string;
  privacyLevel: string;
  contributionType: 'training' | 'validation' | 'testing';
  dataSize: number;
  quality: number;
}

export default function ContributeTrainingPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const [form, setForm] = useState<TrainingContribution>({
    modelId: "",
    dataFile: null,
    dataType: "",
    description: "",
    walletAddress: "",
    privacyLevel: "encrypted",
    contributionType: "training",
    dataSize: 0,
    quality: 0
  });

  // Fetch available models for training contributions
  const { data: models = [] } = useQuery({
    queryKey: ['/api/models'],
    enabled: false // Will enable when backend is ready
  });

  // Contribution submission mutation
  const contributeDataMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      setIsUploading(true);
      setUploadProgress(0);

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + Math.random() * 10;
        });
      }, 300);

      const response = await fetch('/api/training/contribute', {
        method: 'POST',
        body: formData
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (!response.ok) {
        throw new Error('Contribution failed');
      }
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Training Data Contributed Successfully",
        description: `You've earned ${data.rewardTokens} RWD tokens for your contribution`
      });
      queryClient.invalidateQueries({ queryKey: ['/api/contributions'] });
      setLocation('/');
    },
    onError: (error: any) => {
      toast({
        title: "Contribution Failed",
        description: error.message,
        variant: "destructive"
      });
    },
    onSettled: () => {
      setIsUploading(false);
      setUploadProgress(0);
    }
  });

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    const file = files[0];
    const validTypes = ['.csv', '.json', '.txt', '.parquet', '.jsonl', '.tsv', '.xlsx'];
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    
    if (!validTypes.includes(fileExtension)) {
      toast({
        title: "Invalid File Type",
        description: "Please upload a valid data file (.csv, .json, .txt, .parquet, .jsonl, .tsv, .xlsx)",
        variant: "destructive"
      });
      return;
    }

    if (file.size > 100 * 1024 * 1024) { // 100MB limit
      toast({
        title: "File Too Large",
        description: "Data files must be under 100MB",
        variant: "destructive"
      });
      return;
    }

    setForm(prev => ({ 
      ...prev, 
      dataFile: file,
      dataSize: file.size 
    }));
    
    toast({
      title: "Data File Selected",
      description: `${file.name} (${(file.size / 1024 / 1024).toFixed(2)}MB)`
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.dataFile) {
      toast({
        title: "Data File Required",
        description: "Please select a training data file to contribute",
        variant: "destructive"
      });
      return;
    }

    if (!form.walletAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
      toast({
        title: "Invalid Wallet Address",
        description: "Please enter a valid Ethereum wallet address",
        variant: "destructive"
      });
      return;
    }

    const formData = new FormData();
    formData.append('file', form.dataFile);
    formData.append('modelId', form.modelId);
    formData.append('dataType', form.dataType);
    formData.append('description', form.description);
    formData.append('walletAddress', form.walletAddress);
    formData.append('privacyLevel', form.privacyLevel);
    formData.append('contributionType', form.contributionType);

    contributeDataMutation.mutate(formData);
  };

  const getRewardEstimate = () => {
    const baseReward = form.contributionType === 'training' ? 25 : 
                      form.contributionType === 'validation' ? 15 : 10;
    const sizeMultiplier = Math.min(form.dataSize / (1024 * 1024), 50) / 50; // Max 50MB for full multiplier
    const privacyBonus = form.privacyLevel === 'encrypted' ? 1.2 : 1.0;
    
    return Math.round(baseReward * (1 + sizeMultiplier) * privacyBonus);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-6">
        <Button 
          variant="ghost" 
          onClick={() => setLocation('/')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Marketplace
        </Button>
        
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Contribute Training Data</h1>
          <p className="text-muted-foreground">
            Help improve AI models by contributing high-quality training data and earn RWD tokens
          </p>
        </div>
      </div>

      <Tabs defaultValue="contribute" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="contribute">Contribute Data</TabsTrigger>
          <TabsTrigger value="privacy">Privacy & Security</TabsTrigger>
        </TabsList>

        <TabsContent value="contribute" className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Contribution Type Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target className="h-5 w-5" />
                  <span>Contribution Type</span>
                </CardTitle>
                <CardDescription>
                  Choose how you want to contribute to AI model improvement
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    {
                      type: 'training',
                      title: 'Training Data',
                      description: 'Help train new models',
                      reward: '20-30 RWD',
                      icon: Brain
                    },
                    {
                      type: 'validation',
                      title: 'Validation Data',
                      description: 'Validate model performance',
                      reward: '10-20 RWD',
                      icon: CheckCircle
                    },
                    {
                      type: 'testing',
                      title: 'Test Data',
                      description: 'Test model accuracy',
                      reward: '5-15 RWD',
                      icon: FileText
                    }
                  ].map((option) => {
                    const Icon = option.icon;
                    const isSelected = form.contributionType === option.type;
                    
                    return (
                      <Card 
                        key={option.type}
                        className={`cursor-pointer transition-all ${
                          isSelected 
                            ? 'border-primary bg-primary/5' 
                            : 'hover:border-primary/50'
                        }`}
                        onClick={() => setForm(prev => ({ 
                          ...prev, 
                          contributionType: option.type as any 
                        }))}
                      >
                        <CardContent className="p-4 text-center">
                          <Icon className={`h-8 w-8 mx-auto mb-2 ${
                            isSelected ? 'text-primary' : 'text-muted-foreground'
                          }`} />
                          <h3 className="font-semibold">{option.title}</h3>
                          <p className="text-sm text-muted-foreground mb-2">
                            {option.description}
                          </p>
                          <Badge variant={isSelected ? "default" : "secondary"}>
                            {option.reward}
                          </Badge>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* File Upload */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Upload className="h-5 w-5" />
                  <span>Training Data File</span>
                </CardTitle>
                <CardDescription>
                  Upload your dataset. Supported formats: CSV, JSON, TXT, Parquet, JSONL, TSV, XLSX
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div 
                  className="border-2 border-dashed rounded-lg p-8 text-center border-muted-foreground/25 hover:border-muted-foreground/50 transition-colors cursor-pointer"
                  onClick={() => {
                    if (!form.dataFile) {
                      const fileInput = document.getElementById('data-file') as HTMLInputElement;
                      if (fileInput) {
                        fileInput.click();
                      }
                    }
                  }}
                >
                  {form.dataFile ? (
                    <div className="space-y-4">
                      <CheckCircle className="h-12 w-12 text-green-600 mx-auto" />
                      <div>
                        <p className="font-medium">{form.dataFile.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {(form.dataFile.size / 1024 / 1024).toFixed(2)}MB
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setForm(prev => ({ ...prev, dataFile: null, dataSize: 0 }))}
                      >
                        Remove File
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <Database className="h-12 w-12 text-muted-foreground mx-auto" />
                      <div>
                        <p className="text-lg font-medium">Drop your data file here</p>
                        <p className="text-sm text-muted-foreground">
                          or click to browse files
                        </p>
                      </div>
                      <input
                        type="file"
                        id="data-file"
                        className="hidden"
                        accept=".csv,.json,.txt,.parquet,.jsonl,.tsv,.xlsx"
                        onChange={(e) => handleFileSelect(e.target.files)}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          const fileInput = document.getElementById('data-file') as HTMLInputElement;
                          if (fileInput) {
                            fileInput.click();
                          }
                        }}
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        Browse Files
                      </Button>
                    </div>
                  )}
                </div>

                {isUploading && (
                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Uploading and processing...</span>
                      <span>{Math.round(uploadProgress)}%</span>
                    </div>
                    <Progress value={uploadProgress} />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Data Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="h-5 w-5" />
                  <span>Data Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="dataType">Data Type</Label>
                    <Select value={form.dataType} onValueChange={(value) => setForm(prev => ({ ...prev, dataType: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select data type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="text">Text/NLP Data</SelectItem>
                        <SelectItem value="images">Image Data</SelectItem>
                        <SelectItem value="audio">Audio Data</SelectItem>
                        <SelectItem value="tabular">Tabular Data</SelectItem>
                        <SelectItem value="time-series">Time Series Data</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="walletAddress">Your Wallet Address</Label>
                    <Input
                      id="walletAddress"
                      value={form.walletAddress}
                      onChange={(e) => setForm(prev => ({ ...prev, walletAddress: e.target.value }))}
                      placeholder="0x742d35Cc6634C0532925a3b8D4..."
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Data Description</Label>
                  <Textarea
                    id="description"
                    value={form.description}
                    onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe your dataset: source, format, size, quality, and any preprocessing steps..."
                    rows={4}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="privacy">Privacy Level</Label>
                  <Select value={form.privacyLevel} onValueChange={(value) => setForm(prev => ({ ...prev, privacyLevel: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="encrypted">Encrypted (Recommended) - +20% reward</SelectItem>
                      <SelectItem value="anonymized">Anonymized - Standard reward</SelectItem>
                      <SelectItem value="public">Public - Standard reward</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Reward Preview */}
            <Card className="border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-950/20">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-green-800 dark:text-green-200">
                  <Coins className="h-5 w-5" />
                  <span>Estimated Reward</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center space-y-2">
                  <p className="text-3xl font-bold text-green-600">
                    {getRewardEstimate()} RWD
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Based on contribution type, data size, and privacy level
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Submit Button */}
            <div className="flex justify-center">
              <Button 
                type="submit" 
                size="lg" 
                disabled={isUploading || !form.dataFile}
                className="w-full md:w-auto px-8"
              >
                {isUploading ? (
                  <>
                    <Upload className="h-4 w-4 mr-2 animate-spin" />
                    Contributing Data...
                  </>
                ) : (
                  <>
                    <Database className="h-4 w-4 mr-2" />
                    Contribute Training Data
                  </>
                )}
              </Button>
            </div>
          </form>
        </TabsContent>

        <TabsContent value="privacy" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Privacy-Preserving Architecture</span>
              </CardTitle>
              <CardDescription>
                How we protect your data while enabling collaborative AI training
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Data Protection</h3>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>End-to-end encryption</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>Zero-knowledge proofs</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>Federated learning protocols</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>Differential privacy</span>
                    </li>
                  </ul>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Compute-to-Data</h3>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>Data never leaves your control</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>Only model updates are shared</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>Decentralized IPFS storage</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>Blockchain verification</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-lg">
                <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
                  Inspired by Leading Privacy Frameworks
                </h4>
                <p className="text-blue-700 dark:text-blue-300 text-sm">
                  Our architecture implements Ocean Protocol's compute-to-data paradigm, 
                  ensuring your sensitive data remains private while contributing to 
                  collective AI intelligence. You maintain full ownership and control.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}