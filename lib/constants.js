// آدرس‌های قراردادهای دیپلوی‌شده روی Ritual Chain Testnet
export const RITUAL_CHAIN = {
  chainIdHex: "0x7BB", // 1979 به هگزادسیمال
  chainIdDecimal: 1979,
  chainName: "Ritual Chain Testnet",
  rpcUrl: "https://rpc.ritualfoundation.org",
  explorerUrl: "https://explorer.ritualfoundation.org",
  nativeCurrency: {
    name: "RITUAL",
    symbol: "RITUAL",
    decimals: 18,
  },
};

export const USDC_ADDRESS = "0x7AeA0d0538b2a148eCfc6007C853508C4F26183A";
export const USDT_ADDRESS = "0xa5E15C9937B45E857854f86Cb7128696BFe332aC";
export const SWAP_ADDRESS = "0xccE0c6EcAc1acD2f3F2ADEF9a0a02d981B24fAf8";

// ABI ساده ERC20 (فقط توابعی که لازم داریم)
export const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
];

// ABI قرارداد SimpleSwap
export const SWAP_ABI = [
  "function reserveUSDT() view returns (uint256)",
  "function reserveUSDC() view returns (uint256)",
  "function getAmountOut(uint256 amountIn, uint256 reserveIn, uint256 reserveOut) pure returns (uint256)",
  "function swapUSDTforUSDC(uint256 amountIn, uint256 minAmountOut)",
  "function swapUSDCforUSDT(uint256 amountIn, uint256 minAmountOut)",
];
