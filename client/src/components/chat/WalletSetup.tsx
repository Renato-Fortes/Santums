import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Wallet, ClipboardType, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface WalletSetupProps {
  walletAddress: string;
  onWalletAddressChange: (address: string) => void;
}

export default function WalletSetup({ walletAddress, onWalletAddressChange }: WalletSetupProps) {
  const [inputValue, setInputValue] = useState(walletAddress);
  const { toast } = useToast();

  const handlePasteAddress = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.match(/^0x[a-fA-F0-9]{40}$/)) {
        setInputValue(text);
        onWalletAddressChange(text);
        toast({
          title: "Address Pasted",
          description: "Wallet address has been set successfully",
        });
      } else {
        toast({
          title: "Invalid Address",
          description: "Please paste a valid Ethereum address",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "ClipboardType Failed",
        description: "Could not access clipboard",
        variant: "destructive",
      });
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    
    if (value.match(/^0x[a-fA-F0-9]{40}$/) || value === "") {
      onWalletAddressChange(value);
    }
  };

  const isValidAddress = inputValue.match(/^0x[a-fA-F0-9]{40}$/);

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center space-x-2">
          <Wallet className="text-accent" size={20} />
          <h3 className="text-lg font-semibold text-foreground">Wallet Setup</h3>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="wallet-address" className="text-sm font-medium text-foreground mb-2 block">
            Your Wallet Address
          </Label>
          <div className="relative">
            <Input
              id="wallet-address"
              type="text"
              placeholder="0x742d35Cc6634C0532925a3b8D4020..."
              value={inputValue}
              onChange={handleInputChange}
              className="pr-10 font-mono text-sm"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute inset-y-0 right-0 px-3"
              onClick={handlePasteAddress}
            >
              <ClipboardType size={14} />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Enter your Ethereum wallet address to receive RWD tokens
          </p>
          
          {inputValue && !isValidAddress && (
            <p className="text-xs text-destructive mt-1">
              Please enter a valid Ethereum address (42 characters starting with 0x)
            </p>
          )}
        </div>
        
        <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg border border-accent/20">
          <div className="flex items-center space-x-2">
            <Info className="text-accent" size={16} />
            <span className="text-sm font-medium text-accent">Testnet Mode</span>
          </div>
          <Badge variant="secondary" className="bg-accent/20 text-accent">
            Goerli
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
