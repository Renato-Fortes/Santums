import { ethers } from "ethers";

// ERC-20 Token ABI (simplified for transfer function)
const TOKEN_ABI = [
  {
    "inputs": [
      {"name": "to", "type": "address"},
      {"name": "amount", "type": "uint256"}
    ],
    "name": "transfer",
    "outputs": [{"name": "", "type": "bool"}],
    "type": "function"
  },
  {
    "inputs": [{"name": "account", "type": "address"}],
    "name": "balanceOf",
    "outputs": [{"name": "", "type": "uint256"}],
    "type": "function"
  }
];

export class BlockchainService {
  private provider: ethers.JsonRpcProvider | null = null;
  private wallet: ethers.Wallet | null = null;
  private tokenContract: ethers.Contract | null = null;
  private isConfigured: boolean = false;

  constructor() {
    try {
      // Use environment variables for blockchain configuration
      const rpcUrl = process.env.RPC_URL || process.env.ETHEREUM_RPC_URL || "https://goerli.infura.io/v3/your-project-id";
      const privateKey = process.env.PRIVATE_KEY || process.env.DEPLOYER_PRIVATE_KEY || "";
      const tokenAddress = process.env.TOKEN_ADDRESS || process.env.REWARD_TOKEN_ADDRESS || "";

      if (!privateKey || !tokenAddress) {
        console.warn("Blockchain service not configured - missing environment variables:");
        console.warn("- PRIVATE_KEY:", privateKey ? "✓" : "✗");
        console.warn("- TOKEN_ADDRESS:", tokenAddress ? "✓" : "✗");
        console.warn("- RPC_URL:", rpcUrl ? "✓" : "✗");
        console.warn("Blockchain features will be disabled until configured.");
        return;
      }

      this.provider = new ethers.JsonRpcProvider(rpcUrl);
      this.wallet = new ethers.Wallet(privateKey, this.provider);
      this.tokenContract = new ethers.Contract(tokenAddress, TOKEN_ABI, this.wallet);
      this.isConfigured = true;
      console.log("Blockchain service configured successfully");
    } catch (error) {
      console.error("Failed to initialize blockchain service:", error);
      this.isConfigured = false;
    }
  }

  async sendRewardToken(recipientAddress: string, amount: string = "1"): Promise<string> {
    if (!this.isConfigured || !this.tokenContract) {
      console.log(`Blockchain not configured - simulating reward of ${amount} RWD to ${recipientAddress}`);
      // Return a mock transaction hash for demonstration
      return "0x" + Math.random().toString(16).substring(2, 66);
    }

    try {
      // Convert amount to wei (assuming 18 decimals)
      const amountWei = ethers.parseEther(amount);
      
      console.log(`Sending ${amount} RWD tokens to ${recipientAddress}`);
      
      // Send the transaction
      const tx = await this.tokenContract.transfer(recipientAddress, amountWei);
      
      console.log(`Transaction sent: ${tx.hash}`);
      
      // Wait for confirmation
      const receipt = await tx.wait();
      
      console.log(`Transaction confirmed: ${receipt.hash}`);
      
      return receipt.hash;
    } catch (error: any) {
      console.error("Blockchain transaction error:", error);
      throw new Error(`Failed to send reward token: ${error.message}`);
    }
  }

  async getTokenBalance(walletAddress: string): Promise<string> {
    if (!this.isConfigured || !this.tokenContract) {
      console.log(`Blockchain not configured - returning mock balance for ${walletAddress}`);
      // Return a mock balance for demonstration
      return (Math.random() * 100).toFixed(1);
    }

    try {
      const balance = await this.tokenContract.balanceOf(walletAddress);
      return ethers.formatEther(balance);
    } catch (error: any) {
      console.error("Failed to get token balance:", error);
      return "0";
    }
  }

  async getWalletETHBalance(): Promise<string> {
    if (!this.isConfigured || !this.provider || !this.wallet) {
      return "0";
    }

    try {
      const balance = await this.provider.getBalance(this.wallet.address);
      return ethers.formatEther(balance);
    } catch (error: any) {
      console.error("Failed to get ETH balance:", error);
      return "0";
    }
  }

  isBlockchainConfigured(): boolean {
    return this.isConfigured;
  }
}

export const blockchainService = new BlockchainService();
