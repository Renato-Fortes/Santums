// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title RewardToken
 * @dev ERC20 Token for rewarding users in the AI chatbot application
 * Symbol: RWD
 * Decimals: 18
 */
contract RewardToken is ERC20, Ownable {
    
    constructor(address initialOwner) ERC20("RewardToken", "RWD") Ownable(initialOwner) {
        // Mint initial supply to the owner (deployer)
        // 1,000,000 RWD tokens with 18 decimals
        _mint(initialOwner, 1000000 * 10**decimals());
    }
    
    /**
     * @dev Mint new tokens to a specific address
     * Only the owner can mint new tokens
     * @param to Address to receive the tokens
     * @param amount Amount of tokens to mint (in wei, considering 18 decimals)
     */
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }
    
    /**
     * @dev Burn tokens from the caller's balance
     * @param amount Amount of tokens to burn (in wei, considering 18 decimals)
     */
    function burn(uint256 amount) public {
        _burn(_msgSender(), amount);
    }
    
    /**
     * @dev Burn tokens from a specific address (with allowance)
     * @param from Address to burn tokens from
     * @param amount Amount of tokens to burn (in wei, considering 18 decimals)
     */
    function burnFrom(address from, uint256 amount) public {
        _burn(from, amount);
        _approve(from, _msgSender(), allowance(from, _msgSender()) - amount);
    }
    
    /**
     * @dev Override decimals to ensure 18 decimal places
     */
    function decimals() public view virtual override returns (uint8) {
        return 18;
    }
}
