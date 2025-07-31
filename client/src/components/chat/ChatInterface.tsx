import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bot, User, Send, MessageSquare, Coins, Brain, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Message {
  id: string;
  content: string;
  role: "user" | "assistant";
  createdAt: Date;
}

interface Reward {
  id: string;
  messageId: string | null;
  amount: string;
  status: string;
  transactionHash?: string | null;
  createdAt: Date;
}

interface ChatInterfaceProps {
  walletAddress: string;
  selectedModelId?: string | null;
}

export default function ChatInterface({ walletAddress, selectedModelId }: ChatInterfaceProps) {
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentModel, setCurrentModel] = useState(selectedModelId || "gpt-4o");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Available AI models
  const availableModels = [
    { id: "gpt-4o", name: "GPT-4o (OpenAI)", description: "Latest OpenAI model - most capable", tokens: "1 RWD per question" },
    { id: "1", name: "CodeAssist Pro", description: "Advanced code generation", tokens: "2 RWD per question" },
    { id: "2", name: "TextCraft GPT", description: "Creative writing assistant", tokens: "2 RWD per question" },
    { id: "3", name: "VisionAI Ultra", description: "Image analysis and vision", tokens: "3 RWD per question" }
  ];

  // Set current model when selectedModelId changes
  useEffect(() => {
    if (selectedModelId) {
      setCurrentModel(selectedModelId);
    }
  }, [selectedModelId]);

  // Fetch chat history
  const { data: chatData } = useQuery<{messages: Message[], rewards: Reward[]}>({
    queryKey: ["/api/chat", walletAddress],
    enabled: !!walletAddress,
  });

  const messages: Message[] = chatData?.messages || [];
  const rewards: Reward[] = chatData?.rewards || [];

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (data: { message: string; walletAddress: string; modelId?: string }) => {
      const response = await apiRequest("POST", "/api/ask", data);
      return await response.json();
    },
    onSuccess: (data) => {
      // Refresh chat history and balance
      queryClient.invalidateQueries({ queryKey: ["/api/chat", walletAddress] });
      queryClient.invalidateQueries({ queryKey: ["/api/balance", walletAddress] });
      queryClient.invalidateQueries({ queryKey: ["/api/rewards", walletAddress] });
      
      // Show reward notification
      toast({
        title: "Reward Earned!",
        description: `+${data.reward.amount} RWD Token earned for your question!`,
        duration: 3000,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsLoading(false);
    },
  });

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!message.trim()) return;
    if (!walletAddress) {
      toast({
        title: "Wallet Required",
        description: "Please enter your wallet address first",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    sendMessageMutation.mutate({ 
      message: message.trim(), 
      walletAddress,
      modelId: currentModel 
    });
    setMessage("");
  };

  const getSelectedModel = () => {
    return availableModels.find(model => model.id === currentModel) || availableModels[0];
  };

  const getRewardAmount = () => {
    const model = getSelectedModel();
    if (model.id === "gpt-4o") return "1";
    return "2"; // Marketplace models give more tokens
  };

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const formatTimestamp = (date: Date | string) => {
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hours ago`;
    return d.toLocaleDateString();
  };

  return (
    <Card className="h-[600px] flex flex-col cyber-border glow-effect">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border holographic-bg">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-foreground neon-text">AI Assistant</h2>
          <div className="flex items-center space-x-2 text-sm text-primary">
            <MessageSquare size={16} className="pulse-animation" />
            <span>{messages.length} messages</span>
          </div>
        </div>
        
        {/* Model Selection */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Brain className="h-4 w-4 text-primary pulse-animation" />
            <span className="text-sm font-medium">Model:</span>
            <div className="min-w-[200px]">
              <select 
                value={currentModel} 
                onChange={(e) => setCurrentModel(e.target.value)}
                className="text-sm bg-background border border-primary/30 rounded px-2 py-1 glow-effect hover:border-primary transition-all"
              >
                {availableModels.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="flex items-center space-x-1 text-xs">
            <Coins className="h-3 w-3 text-accent pulse-animation" />
            <span className="text-primary font-semibold">{getSelectedModel().tokens}</span>
          </div>
        </div>
        
        {selectedModelId && (
          <div className="mt-2 p-2 bg-primary/10 border border-primary/20 rounded text-xs text-primary glow-effect">
            Using {getSelectedModel().name} - {getSelectedModel().description}
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-8">
            <Bot className="mx-auto mb-4 text-muted-foreground" size={48} />
            <h3 className="text-lg font-medium text-foreground mb-2">Welcome to Santums!</h3>
            <p className="text-muted-foreground mb-3">Ask me anything and earn RWD tokens for each question!</p>
            <div className="flex justify-center space-x-6 text-sm">
              <div className="text-center">
                <div className="font-medium text-primary">GPT-4o</div>
                <div className="text-muted-foreground">1 RWD/question</div>
              </div>
              <div className="text-center">
                <div className="font-medium text-primary">Marketplace Models</div>
                <div className="text-muted-foreground">2-3 RWD/question</div>
              </div>
            </div>
          </div>
        )}

        {messages.map((msg, index) => {
          const reward = rewards.find(r => r.messageId === msg.id);
          const isAi = msg.role === "assistant";
          
          return (
            <div key={msg.id} className={`flex items-start space-x-3 ${isAi ? "" : "justify-end"}`}>
              {isAi && (
                <div className="w-8 h-8 gradient-bg rounded-full flex items-center justify-center flex-shrink-0 glow-effect">
                  <Bot className="text-white" size={12} />
                </div>
              )}
              
              <div className={`flex-1 max-w-lg ${isAi ? "" : "text-right"}`}>
                <div className={`p-4 rounded-lg ${
                  isAi 
                    ? "bg-muted glass-effect border border-primary/10" 
                    : "gradient-bg text-white ml-auto glow-effect"
                }`}>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
                
                {/* Reward notification for AI messages */}
                {isAi && reward && (
                  <div className="mt-3 inline-flex items-center space-x-2 bg-secondary/10 text-secondary px-3 py-2 rounded-lg border border-secondary/20">
                    <Coins size={14} />
                    <span className="text-sm font-medium">+{reward.amount} RWD Token Earned!</span>
                  </div>
                )}
                
                <div className={`flex items-center mt-2 text-xs text-muted-foreground ${
                  isAi ? "" : "justify-end"
                }`}>
                  <span>{isAi ? "AI Assistant" : "You"}</span>
                  <span className="mx-2">•</span>
                  <span>{formatTimestamp(msg.createdAt)}</span>
                </div>
              </div>
              
              {!isAi && (
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="text-primary-foreground" size={12} />
                </div>
              )}
            </div>
          );
        })}
        
        {isLoading && (
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center flex-shrink-0">
              <Bot className="text-primary-foreground animate-pulse" size={12} />
            </div>
            <div className="flex-1">
              <div className="bg-muted rounded-lg p-4 max-w-lg">
                <div className="flex space-x-2">
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-border p-4">
        <form onSubmit={handleSendMessage} className="flex space-x-3">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`Ask ${getSelectedModel().name} anything...`}
            disabled={isLoading || !walletAddress}
            className="flex-1"
          />
          <Button 
            type="submit" 
            disabled={isLoading || !message.trim() || !walletAddress}
            className="px-6"
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <>
                <span className="mr-2">Send</span>
                <Send size={16} />
              </>
            )}
          </Button>
        </form>
        
        <div className="flex justify-between items-center mt-2 text-xs">
          {!walletAddress ? (
            <p className="text-muted-foreground">
              Enter your wallet address in the sidebar to start earning tokens
            </p>
          ) : (
            <p className="text-muted-foreground">
              Each question earns you {getRewardAmount()} RWD token{getRewardAmount() !== "1" ? "s" : ""}
            </p>
          )}
          
          {walletAddress && (
            <div className="flex items-center space-x-1 text-green-600">
              <CheckCircle className="h-3 w-3" />
              <span>Ready to earn</span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
