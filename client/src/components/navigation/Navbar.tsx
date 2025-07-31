import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Store, MessageCircle, Shield, Coins } from "lucide-react";

export default function Navbar() {
  const [location] = useLocation();

  const navItems = [
    { path: "/", label: "Marketplace", icon: Store },
    { path: "/chat", label: "AI Chat", icon: MessageCircle },
    { path: "/federated", label: "Federated Learning", icon: Shield },
  ];

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 glass-effect">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-3 group">
            <div className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center glow-effect transition-all group-hover:scale-110">
              <Shield className="text-white" size={16} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground neon-text">Santums</h1>
              <p className="text-xs text-muted-foreground">Decentralized AI Marketplace</p>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center space-x-6">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.path;
              
              return (
                <Link key={item.path} href={item.path}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    className={`flex items-center gap-2 transition-all ${
                      isActive ? 'gradient-bg border-0 text-white' : 'hover:bg-primary/10 hover:text-primary'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}

            {/* Decentralization Status */}
            <Badge variant="outline" className="flex items-center gap-1 border-accent/50 text-accent pulse-animation">
              <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
              Partially Decentralized
            </Badge>

            {/* Token Balance */}
            <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full border border-primary/20 glow-effect">
              <Coins className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">0 RWD</span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}