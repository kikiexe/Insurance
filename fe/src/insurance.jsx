import React, { useState } from "react";
import { ethers } from "ethers";
import {
  FaPiggyBank,
  FaHeartbeat,
  FaGraduationCap,
  FaShieldAlt,
  FaCheckCircle,
  FaArrowRight,
  FaStar,
  FaUsers,
  FaClock,
  FaCoins,
  FaBitcoin,
} from "react-icons/fa";
// Impor konfigurasi kontrak kita
import { factoryContractConfig, idrxContractConfig } from "./config.js";
import "./index.css";

const InsuranceSelection = () => {
  const [selectedInsurance, setSelectedInsurance] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("IDRX");
  // State untuk melacak status transaksi
  const [isProcessing, setIsProcessing] = useState(false);
  const [txStatus, setTxStatus] = useState("");

  const insuranceTypes = [
    { id: "pension", title: "Pension Fund Insurance", subtitle: "Secure your future with an ETH-based pension fund.", icon: FaPiggyBank, color: "from-blue-500 to-cyan-500", features: ["Funds locked in a smart contract", "Automatic payout at maturity", "Assignable beneficiary"], benefits: ["Assets safe from fiat inflation", "Transparent and immutable", "100% ownership of funds"], priceIDRX: "50000 IDRX", priceBTC: "0.0001 BTC", coverage: "One-Time Premium" },
    { id: "education", title: "Education Insurance", subtitle: "Guarantee your child's education funds in the future.", icon: FaGraduationCap, color: "from-purple-500 to-indigo-500", features: ["Flexible term based on education level", "Automatic fund release when needed", "Protection for parents' risk"], benefits: ["Guaranteed funds through university", "Assets protected on the blockchain", "Instant, bureaucracy-free claims"], priceIDRX: "100000 IDRX", priceBTC: "0.0002 BTC", coverage: "One-Time Premium" },
    { id: "life", title: "Life Insurance", subtitle: "Protect your family's finances from unexpected risks.", icon: FaShieldAlt, color: "from-rose-500 to-red-500", features: ["Coverage up to 100M IDRX", "Claim verification via trusted Oracle", "Clear beneficiary designation"], benefits: ["Instant payout after verification", "Provides peace of mind for your family", "Fully on-chain process"], priceIDRX: "20000 IDRX", priceBTC: "0.00004 BTC", coverage: "One-Time Premium" },
    { id: "health", title: "Health Insurance (Parametric)", subtitle: "Automated claims for specific medical conditions.", icon: FaHeartbeat, color: "from-green-500 to-emerald-500", features: ["Focus on critical illnesses", "Automated claims based on Oracle data", "No complex administrative processes"], benefits: ["Funds released upon verified diagnosis", "Helps with unexpected medical costs", "Fast and efficient"], priceIDRX: "30000 IDRX", priceBTC: "0.00006 BTC", coverage: "One-Time Premium" },
  ];

  // --- FUNGSI BARU UNTUK MEMBELI POLIS ---
  async function handleBuyPolicy(insurance) {
    if (!window.ethereum) {
      alert("Please install MetaMask!");
      return;
    }

    setIsProcessing(true);
    setTxStatus("Connecting to wallet...");

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      const idrxContract = new ethers.Contract(idrxContractConfig.address, idrxContractConfig.abi, signer);
      const factoryContract = new ethers.Contract(factoryContractConfig.address, factoryContractConfig.abi, signer);

      const premium = ethers.parseUnits(insurance.priceIDRX, 18); // IDRX punya 18 desimal
      const userAddress = await signer.getAddress();

      // --- Langkah 1: Approval ---
      setTxStatus("1/2 - Requesting approval to spend your IDRX...");
      const allowance = await idrxContract.allowance(userAddress, factoryContractConfig.address);
      
      if (allowance < premium) {
        const approveTx = await idrxContract.approve(factoryContractConfig.address, premium);
        await approveTx.wait(); // Tunggu transaksi approval selesai
      }

      // --- Langkah 2: Membuat Polis ---
      setTxStatus("2/2 - Creating your insurance policy...");
      
      // Kita asumsikan semua adalah Endowment untuk contoh ini
      // Durasi kita set 1 tahun (dalam detik) sebagai contoh
      const oneYearInSeconds = 365 * 24 * 60 * 60;
      const createPolicyTx = await factoryContract.createEndowmentPolicy(userAddress, premium, oneYearInSeconds);
      
      await createPolicyTx.wait(); // Tunggu transaksi pembuatan polis selesai

      setTxStatus("Policy created successfully!");
      alert("Selamat! Polis asuransi Anda telah berhasil dibuat.");

    } catch (error) {
      console.error("Transaction failed:", error);
      setTxStatus("Transaction failed. Check console for details.");
      alert("Transaksi gagal. Silakan periksa konsol untuk detailnya.");
    } finally {
      setIsProcessing(false);
    }
  }

  const handleInsuranceSelect = (insurance) => {
    window.scrollTo(0, 0);
    setSelectedInsurance(insurance);
    setShowDetails(true);
  };

  const handleBack = () => {
    setShowDetails(false);
    setTxStatus(""); // Reset status saat kembali
  };

  if (showDetails && selectedInsurance) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center p-4">
        <div className="max-w-4xl mx-auto w-full">
          <div className="text-center mb-8">
            <button onClick={handleBack} className="inline-flex items-center text-blue-400 hover:text-blue-300 mb-4 transition-colors">
              <FaArrowRight className="rotate-180 mr-2" />
              Back to Insurance Options
            </button>
            <h1 className="text-4xl font-bold text-white mb-2">{selectedInsurance.title}</h1>
            <p className="text-gray-300 text-lg">{selectedInsurance.subtitle}</p>
          </div>
          <div className="glass-card overflow-hidden">
            <div className={`bg-gradient-to-r ${selectedInsurance.color} text-white p-8`}>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center text-center sm:text-left">
                        <selectedInsurance.icon className="text-5xl mr-4 flex-shrink-0" />
                        <div><h2 className="text-3xl font-bold">{selectedInsurance.title}</h2></div>
                    </div>
                    <div className="text-center sm:text-right flex-shrink-0">
                        <p className="text-3xl font-bold">{paymentMethod === 'IDRX' ? `${selectedInsurance.priceIDRX} IDRX` : selectedInsurance.priceBTC}</p>
                        <p className="text-white/80">{selectedInsurance.coverage}</p>
                    </div>
                </div>
            </div>
            <div className="p-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-2xl font-semibold text-white mb-4">Main Features</h3>
                  <ul className="space-y-3">
                    {selectedInsurance.features.map((feature, index) => (
                      <li key={index} className="flex items-start">
                        <FaStar className="text-yellow-400 mt-1 mr-3 flex-shrink-0" />
                        <span className="text-gray-300">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-2xl font-semibold text-white mb-4">Benefits</h3>
                  <ul className="space-y-3">
                    {selectedInsurance.benefits.map((benefit, index) => (
                      <li key={index} className="flex items-start">
                        <FaCheckCircle className="text-green-400 mt-1 mr-3 flex-shrink-0" />
                        <span className="text-gray-300">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="mt-8 pt-8 border-t border-white/20">
                {isProcessing ? (
                  <div className="text-center text-blue-300">{txStatus}</div>
                ) : (
                  <button 
                    onClick={() => handleBuyPolicy(selectedInsurance)}
                    className="w-full btn-gradient-blue py-3 px-6 text-lg flex items-center justify-center gap-2"
                  >
                    <FaCoins />
                    Buy Policy with IDRX
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ... (kode untuk tampilan utama tetap sama)
  return (
    <div className="w-full p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">Choose Your Insurance Product</h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Built on smart contracts for transparency, security, and automated claims.
          </p>

          <div className="flex justify-center items-center gap-2 mt-6 p-2 glass-card max-w-sm mx-auto">
            <button 
              onClick={() => setPaymentMethod('IDRX')}
              className={`flex-1 py-2 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 ${paymentMethod === 'IDRX' ? 'bg-blue-600 text-white' : 'bg-transparent text-gray-300'}`}
            >
              <FaCoins /> Buy with IDRX
            </button>
            <button 
              onClick={() => setPaymentMethod('BTC')}
              className={`flex-1 py-2 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 ${paymentMethod === 'BTC' ? 'bg-orange-500 text-white' : 'bg-transparent text-gray-300'}`}
            >
              <FaBitcoin /> Buy with BTC
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {insuranceTypes.map((insurance) => (
            <div key={insurance.id} className="glass-card overflow-hidden flex flex-col justify-between hover:-translate-y-2 transition-transform duration-300 cursor-pointer" onClick={() => handleInsuranceSelect(insurance)}>
              <div className={`bg-gradient-to-r ${insurance.color} text-white p-6 text-center`}>
                <insurance.icon className="text-5xl mx-auto mb-4" />
                <h3 className="text-xl font-bold">{insurance.title}</h3>
                <p className="text-sm opacity-80 h-10">{insurance.subtitle}</p>
              </div>
              <div className="p-6 flex flex-col flex-grow">
                <ul className="space-y-2 mb-4 flex-grow">
                  {insurance.features.slice(0, 2).map((feature, index) => (
                    <li key={index} className="flex items-center text-sm text-gray-300">
                      <FaCheckCircle className="text-green-400 mr-2 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-white/20 pt-4 mt-auto">
                  <p className="text-sm text-gray-400">{insurance.coverage}</p>
                  <p className="text-2xl font-bold text-white mb-4">{paymentMethod === 'IDRX' ? insurance.priceIDRX : insurance.priceBTC}</p>
                  <button className="w-full btn-gradient-blue font-semibold py-2">View Details</button>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-16 text-center">
            <div className="glass-card p-8 max-w-4xl mx-auto">
                <h2 className="text-3xl font-bold text-white mb-6">Why Choose On-Chain Insurance?</h2>
                <div className="grid md:grid-cols-3 gap-8">
                <div className="flex flex-col items-center">
                    <FaShieldAlt className="text-5xl text-blue-400 mb-4" />
                    <h3 className="font-semibold text-white text-lg mb-2">Trusted Smart Contract</h3>
                    <p className="text-gray-300 text-sm">Built with a transparent and audited smart contract for maximum security.</p>
                </div>
                <div className="flex flex-col items-center">
                    <FaUsers className="text-5xl text-blue-400 mb-4" />
                    <h3 className="font-semibold text-white text-lg mb-2">Fully User-Owned</h3>
                    <p className="text-gray-300 text-sm">No intermediaries. Your funds are managed by immutable code.</p>
                </div>
                <div className="flex flex-col items-center">
                    <FaClock className="text-5xl text-blue-400 mb-4" />
                    <h3 className="font-semibold text-white text-lg mb-2">Instant Claims</h3>
                    <p className="text-gray-300 text-sm">Claim payouts are processed instantly by the smart contract without human intervention.</p>
                </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default InsuranceSelection;