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
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
              <Shield className="text-primary-foreground" size={16} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">Santums</h1>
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
                    className="flex items-center gap-2"
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}

            {/* Decentralization Status */}
            <Badge variant="outline" className="flex items-center gap-1">
              <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
              Partially Decentralized
            </Badge>

            {/* Token Balance */}
            <div className="flex items-center gap-2 px-3 py-1 bg-secondary/10 rounded-full">
              <Coins className="w-4 h-4 text-secondary" />
              <span className="text-sm font-medium">0 RWD</span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}