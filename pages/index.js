import { useEffect, useState, useCallback } from "react";
import { BrowserProvider, Contract, formatUnits, parseUnits } from "ethers";
import {
  RITUAL_CHAIN,
  USDC_ADDRESS,
  USDT_ADDRESS,
  SWAP_ADDRESS,
  ERC20_ABI,
  SWAP_ABI,
} from "../lib/constants";

const TOKENS = {
  USDT: { address: USDT_ADDRESS, symbol: "USDT" },
  USDC: { address: USDC_ADDRESS, symbol: "USDC" },
};

export default function Home() {
  const [account, setAccount] = useState(null);
  const [fromToken, setFromToken] = useState("USDT");
  const [toToken, setToToken] = useState("USDC");
  const [amountIn, setAmountIn] = useState("");
  const [amountOut, setAmountOut] = useState("");
  const [balances, setBalances] = useState({ USDT: "0", USDC: "0" });
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const getProvider = () => {
    if (typeof window === "undefined" || !window.ethereum) return null;
    return new BrowserProvider(window.ethereum);
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      setStatus("MetaMask پیدا نشد. لطفاً نصبش کن.");
      return;
    }
    try {
      await ensureRitualNetwork();
      const provider = getProvider();
      const accounts = await provider.send("eth_requestAccounts", []);
      setAccount(accounts[0]);
      setStatus("");
    } catch (err) {
      setStatus("خطا در اتصال کیف پول: " + (err.message || err));
    }
  };

  const ensureRitualNetwork = async () => {
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: RITUAL_CHAIN.chainIdHex }],
      });
    } catch (switchError) {
      if (switchError.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: RITUAL_CHAIN.chainIdHex,
              chainName: RITUAL_CHAIN.chainName,
              nativeCurrency: RITUAL_CHAIN.nativeCurrency,
              rpcUrls: [RITUAL_CHAIN.rpcUrl],
              blockExplorerUrls: [RITUAL_CHAIN.explorerUrl],
            },
          ],
        });
      } else {
        throw switchError;
      }
    }
  };

  const fetchBalances = useCallback(async (acc) => {
    const provider = getProvider();
    if (!provider || !acc) return;
    try {
      const usdt = new Contract(USDT_ADDRESS, ERC20_ABI, provider);
      const usdc = new Contract(USDC_ADDRESS, ERC20_ABI, provider);
      const [balUsdt, balUsdc] = await Promise.all([
        usdt.balanceOf(acc),
        usdc.balanceOf(acc),
      ]);
      setBalances({
        USDT: formatUnits(balUsdt, 18),
        USDC: formatUnits(balUsdc, 18),
      });
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    if (account) fetchBalances(account);
  }, [account, fetchBalances]);

  useEffect(() => {
    if (!window.ethereum) return;
    window.ethereum.on?.("accountsChanged", (accs) => {
      setAccount(accs[0] || null);
    });
  }, []);

  const estimateOut = useCallback(async (value) => {
    if (!value || Number(value) <= 0) {
      setAmountOut("");
      return;
    }
    const provider = getProvider();
    if (!provider) return;
    try {
      const swap = new Contract(SWAP_ADDRESS, SWAP_ABI, provider);
      const [reserveUSDT, reserveUSDC] = await Promise.all([
        swap.reserveUSDT(),
        swap.reserveUSDC(),
      ]);
      const amountInWei = parseUnits(value, 18);
      const reserveIn = fromToken === "USDT" ? reserveUSDT : reserveUSDC;
      const reserveOut = fromToken === "USDT" ? reserveUSDC : reserveUSDT;
      const out = await swap.getAmountOut(amountInWei, reserveIn, reserveOut);
      setAmountOut(formatUnits(out, 18));
    } catch (err) {
      console.error(err);
      setAmountOut("");
    }
  }, [fromToken]);

  useEffect(() => {
    estimateOut(amountIn);
  }, [amountIn, estimateOut]);

  const switchDirection = () => {
    setFromToken(toToken);
    setToToken(fromToken);
    setAmountIn("");
    setAmountOut("");
  };

  const handleSwap = async () => {
    if (!account) {
      await connectWallet();
      return;
    }
    if (!amountIn || Number(amountIn) <= 0) return;

    setLoading(true);
    setStatus("در حال بررسی مجوز (approve)...");
    try {
      const provider = getProvider();
      const signer = await provider.getSigner();
      const tokenInAddress = fromToken === "USDT" ? USDT_ADDRESS : USDC_ADDRESS;
      const tokenIn = new Contract(tokenInAddress, ERC20_ABI, signer);
      const amountInWei = parseUnits(amountIn, 18);

      const currentAllowance = await tokenIn.allowance(account, SWAP_ADDRESS);
      if (currentAllowance < amountInWei) {
        const approveTx = await tokenIn.approve(SWAP_ADDRESS, amountInWei);
        setStatus("در انتظار تأیید approve روی شبکه...");
        await approveTx.wait();
      }

      setStatus("در حال ارسال تراکنش سواپ...");
      const swap = new Contract(SWAP_ADDRESS, SWAP_ABI, signer);
      const minOut = amountOut
        ? (parseUnits(amountOut, 18) * BigInt(990)) / BigInt(1000) // 1% اسلیپیج
        : 0n;

      const tx =
        fromToken === "USDT"
          ? await swap.swapUSDTforUSDC(amountInWei, minOut)
          : await swap.swapUSDCforUSDT(amountInWei, minOut);

      setStatus("در انتظار تأیید تراکنش روی شبکه...");
      await tx.wait();

      setStatus("✅ سواپ با موفقیت انجام شد!");
      setAmountIn("");
      setAmountOut("");
      fetchBalances(account);
    } catch (err) {
      console.error(err);
      setStatus("❌ خطا: " + (err.reason || err.message || "تراکنش انجام نشد"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>🔄 Ritual Swap</h1>

      <div className="card">
        {!account ? (
          <button className="connect-btn" onClick={connectWallet}>
            اتصال کیف پول
          </button>
        ) : (
          <div className="info">
            متصل: {account.slice(0, 6)}...{account.slice(-4)}
          </div>
        )}

        <div className="row">
          <input
            type="number"
            placeholder="0.0"
            value={amountIn}
            onChange={(e) => setAmountIn(e.target.value)}
          />
          <span className="token-label">{fromToken}</span>
        </div>

        {account && (
          <div className="info">
            موجودی شما: {Number(balances[fromToken]).toFixed(4)} {fromToken}
          </div>
        )}

        <div className="switch-btn">
          <button onClick={switchDirection}>⇅</button>
        </div>

        <div className="row">
          <input type="number" placeholder="0.0" value={amountOut ? Number(amountOut).toFixed(6) : ""} disabled />
          <span className="token-label">{toToken}</span>
        </div>

        {account && (
          <div className="info">
            موجودی شما: {Number(balances[toToken]).toFixed(4)} {toToken}
          </div>
        )}

        <button className="main-btn" onClick={handleSwap} disabled={loading}>
          {!account ? "اتصال کیف پول" : loading ? "در حال انجام..." : "سواپ"}
        </button>

        {status && <div className="status">{status}</div>}
      </div>

      <div className="info" style={{ marginTop: 20 }}>
        شبکه: {RITUAL_CHAIN.chainName} · قرارداد سواپ: {SWAP_ADDRESS.slice(0, 8)}...
      </div>
    </div>
  );
}
