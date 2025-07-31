import { useState } from "react";
import ChatInterface from "@/components/chat/ChatInterface";
import WalletSetup from "@/components/chat/WalletSetup";
import TokenBalance from "@/components/chat/TokenBalance";
import RecentRewards from "@/components/chat/RecentRewards";
import SystemStatus from "@/components/chat/SystemStatus";
import { Bot, Check } from "lucide-react";

export default function ChatPage() {
  const [walletAddress, setWalletAddress] = useState<string>("");

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card shadow-sm border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
                <Bot className="text-primary-foreground" size={20} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">AI Reward Chat</h1>
                <p className="text-sm text-muted-foreground">Earn RWD tokens for every question</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 px-3 py-2 bg-secondary/10 rounded-lg border border-secondary/20">
                <div className="w-2 h-2 bg-secondary rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-secondary">Connected</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Chat Interface */}
          <div className="lg:col-span-2">
            <ChatInterface walletAddress={walletAddress} />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <WalletSetup 
              walletAddress={walletAddress}
              onWalletAddressChange={setWalletAddress}
            />
            <TokenBalance walletAddress={walletAddress} />
            <RecentRewards walletAddress={walletAddress} />
            <SystemStatus />
          </div>
        </div>
      </div>
    </div>
  );
}
