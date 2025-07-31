import { useState, useEffect } from "react";
import ChatInterface from "@/components/chat/ChatInterface";
import WalletSetup from "@/components/chat/WalletSetup";
import TokenBalance from "@/components/chat/TokenBalance";
import RecentRewards from "@/components/chat/RecentRewards";
import SystemStatus from "@/components/chat/SystemStatus";
import Navbar from "@/components/navigation/Navbar";
import { Bot, Check } from "lucide-react";
import { useLocation, useSearch } from "wouter";

export default function ChatPage() {
  const [walletAddress, setWalletAddress] = useState<string>("");
  const search = useSearch();
  const urlParams = new URLSearchParams(search);
  const selectedModelId = urlParams.get('model');

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Chat Interface */}
          <div className="lg:col-span-2">
            <ChatInterface 
              walletAddress={walletAddress} 
              selectedModelId={selectedModelId}
            />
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
