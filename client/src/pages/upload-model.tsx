import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { 
  Upload, 
  FileText, 
  Brain, 
  CheckCircle, 
  AlertCircle,
  Folder,
  ArrowLeft,
  Zap,
  Shield,
  Database
} from "lucide-react";

interface ModelUploadForm {
  name: string;
  description: string;
  category: string;
  modelType: string;
  walletAddress: string;
  file: File | null;
  tags: string[];
  license: string;
  requirements: string;
}

export default function UploadModelPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const [form, setForm] = useState<ModelUploadForm>({
    name: "",
    description: "",
    category: "",
    modelType: "",
    walletAddress: "",
    file: null,
    tags: [],
    license: "MIT",
    requirements: ""
  });

  const [dragActive, setDragActive] = useState(false);

  // File upload mutation
  const uploadModelMutation = useMutation({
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
      }, 200);

      const response = await fetch('/api/models/upload', {
        method: 'POST',
        body: formData
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (!response.ok) {
        throw new Error('Upload failed');
      }
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Model Uploaded Successfully",
        description: "Your AI model is now available in the marketplace"
      });
      queryClient.invalidateQueries({ queryKey: ['/api/models'] });
      setLocation('/');
    },
    onError: (error: any) => {
      toast({
        title: "Upload Failed",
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
    const validTypes = ['.pkl', '.h5', '.safetensors', '.onnx', '.pt', '.pth', '.pb', '.tflite'];
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    
    if (!validTypes.includes(fileExtension)) {
      toast({
        title: "Invalid File Type",
        description: "Please upload a valid AI model file (.pkl, .h5, .safetensors, .onnx, .pt, .pth, .pb, .tflite)",
        variant: "destructive"
      });
      return;
    }

    if (file.size > 500 * 1024 * 1024) { // 500MB limit
      toast({
        title: "File Too Large",
        description: "Model files must be under 500MB",
        variant: "destructive"
      });
      return;
    }

    setForm(prev => ({ ...prev, file }));
    toast({
      title: "File Selected",
      description: `${file.name} (${(file.size / 1024 / 1024).toFixed(2)}MB)`
    });
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.file) {
      toast({
        title: "Model File Required",
        description: "Please select an AI model file to upload",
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
    formData.append('file', form.file);
    formData.append('name', form.name);
    formData.append('description', form.description);
    formData.append('category', form.category);
    formData.append('modelType', form.modelType);
    formData.append('walletAddress', form.walletAddress);
    formData.append('tags', JSON.stringify(form.tags));
    formData.append('license', form.license);
    formData.append('requirements', form.requirements);

    uploadModelMutation.mutate(formData);
  };

  const addTag = (tag: string) => {
    if (tag && !form.tags.includes(tag)) {
      setForm(prev => ({ ...prev, tags: [...prev.tags, tag] }));
    }
  };

  const removeTag = (tagToRemove: string) => {
    setForm(prev => ({ 
      ...prev, 
      tags: prev.tags.filter(tag => tag !== tagToRemove) 
    }));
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
          <h1 className="text-3xl font-bold">Upload AI Model</h1>
          <p className="text-muted-foreground">
            Share your AI model with the decentralized community and earn RWD tokens
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* File Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Upload className="h-5 w-5" />
              <span>Model File</span>
            </CardTitle>
            <CardDescription>
              Upload your trained AI model file. Supported formats: PKL, H5, SafeTensors, ONNX, PyTorch, TensorFlow
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive 
                  ? "border-primary bg-primary/5" 
                  : "border-muted-foreground/25 hover:border-muted-foreground/50"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => {
                if (!form.file) {
                  const fileInput = document.getElementById('model-file') as HTMLInputElement;
                  if (fileInput) {
                    fileInput.click();
                  }
                }
              }}
              style={{ cursor: form.file ? 'default' : 'pointer' }}
            >
              {form.file ? (
                <div className="space-y-4">
                  <CheckCircle className="h-12 w-12 text-green-600 mx-auto" />
                  <div>
                    <p className="font-medium">{form.file.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {(form.file.size / 1024 / 1024).toFixed(2)}MB
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setForm(prev => ({ ...prev, file: null }))}
                  >
                    Remove File
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <Folder className="h-12 w-12 text-muted-foreground mx-auto" />
                  <div>
                    <p className="text-lg font-medium">Drop your model file here</p>
                    <p className="text-sm text-muted-foreground">
                      or click to browse files
                    </p>
                  </div>
                  <input
                    type="file"
                    id="model-file"
                    className="hidden"
                    accept=".pkl,.h5,.safetensors,.onnx,.pt,.pth,.pb,.tflite"
                    onChange={(e) => handleFileSelect(e.target.files)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const fileInput = document.getElementById('model-file') as HTMLInputElement;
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
                  <span>Uploading...</span>
                  <span>{Math.round(uploadProgress)}%</span>
                </div>
                <Progress value={uploadProgress} />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Model Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>Model Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Model Name</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="My Awesome AI Model"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={form.category} onValueChange={(value) => setForm(prev => ({ ...prev, category: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nlp">Natural Language Processing</SelectItem>
                    <SelectItem value="vision">Computer Vision</SelectItem>
                    <SelectItem value="audio">Audio Processing</SelectItem>
                    <SelectItem value="recommendation">Recommendation Systems</SelectItem>
                    <SelectItem value="classification">Classification</SelectItem>
                    <SelectItem value="generation">Content Generation</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="modelType">Model Type</Label>
                <Select value={form.modelType} onValueChange={(value) => setForm(prev => ({ ...prev, modelType: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select model type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tensorflow">TensorFlow</SelectItem>
                    <SelectItem value="pytorch">PyTorch</SelectItem>
                    <SelectItem value="huggingface">Hugging Face</SelectItem>
                    <SelectItem value="onnx">ONNX</SelectItem>
                    <SelectItem value="scikit-learn">Scikit-Learn</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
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
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe your AI model, its capabilities, training data, and use cases..."
                rows={4}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="requirements">System Requirements</Label>
              <Textarea
                id="requirements"
                value={form.requirements}
                onChange={(e) => setForm(prev => ({ ...prev, requirements: e.target.value }))}
                placeholder="Python 3.8+, TensorFlow 2.0+, 4GB RAM, GPU recommended..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label>Tags</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {form.tags.map((tag, index) => (
                  <Badge key={index} variant="secondary" className="cursor-pointer" onClick={() => removeTag(tag)}>
                    {tag} ×
                  </Badge>
                ))}
              </div>
              <Input
                placeholder="Add tags (press Enter)"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag((e.target as HTMLInputElement).value);
                    (e.target as HTMLInputElement).value = '';
                  }
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Benefits & Rewards */}
        <Card className="border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-950/20">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-green-800 dark:text-green-200">
              <Zap className="h-5 w-5" />
              <span>Rewards & Benefits</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 rounded-lg bg-white/50 dark:bg-gray-900/50">
                <Database className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <h3 className="font-semibold">Decentralized Storage</h3>
                <p className="text-sm text-muted-foreground">Your model is stored on IPFS</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-white/50 dark:bg-gray-900/50">
                <Shield className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <h3 className="font-semibold">Ownership Protection</h3>
                <p className="text-sm text-muted-foreground">Blockchain-verified ownership</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-white/50 dark:bg-gray-900/50">
                <Brain className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <h3 className="font-semibold">Continuous Rewards</h3>
                <p className="text-sm text-muted-foreground">Earn RWD tokens from usage</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="flex justify-center">
          <Button 
            type="submit" 
            size="lg" 
            disabled={isUploading || !form.file}
            className="w-full md:w-auto px-8"
          >
            {isUploading ? (
              <>
                <Upload className="h-4 w-4 mr-2 animate-spin" />
                Uploading Model...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Upload Model to Marketplace
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}