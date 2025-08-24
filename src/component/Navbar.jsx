import React from "react";
import { useNavigate } from "react-router-dom";

const Navbar = ({ onReferralClick, onWithdrawalClick }) => {
  const navigate = useNavigate();

  // Login ke time set kiya gaya display name
  const name = localStorage.getItem("displayName") || "User";

  const handleLogout = () => {
    // jo bhi login info store ki ho, clear kar do
    localStorage.removeItem("displayName");
    localStorage.removeItem("userEmail");
    // (agar token use karte ho to) localStorage.removeItem("authToken");

    // login page par bhej do; replace se back press se wapas na aaye
    navigate("/login", { replace: true });
  };

  return (
    <div className="w-full shadow-md">
      {/* Top Navbar */}
      <div className="bg-gradient-to-r from-cyan-400 to-blue-600 text-white px-6 py-4 flex justify-between items-center">
        {/* Left Logo */}
        <div className="flex items-center">
          <h1 className="text-3xl font-bold text-yellow-300">PLACIFY CONNECT</h1>
        </div>

        {/* Center Icons */}
        <div className="flex space-x-6 text-2xl">
          <span className="cursor-pointer">💻</span>
          <span className="cursor-pointer">📄</span>
          <span className="cursor-pointer">💰</span>
        </div>

        {/* Right User */}
        <div className="flex items-center space-x-4">
          <span className="text-sm">
            Welcome, <b>{name}</b>
          </span>
          <button
            onClick={handleLogout}
            className="border-2 border-yellow-300 text-yellow-200 px-4 py-1 rounded-full hover:bg-yellow-400 hover:text-black transition"
          >
            🚪 Logout
          </button>
        </div>
      </div>

      {/* Bottom Info Bar */}
      <div className="bg-gradient-to-r from-yellow-300 to-yellow-500 text-black px-6 py-2 flex flex-wrap items-center justify-center gap-6 text-sm font-medium">
        <span>📑 Your Total Entries: <b>0</b></span>
        <span>🎯 Today’s Entries: <b>0/500</b></span>
        <span>💵 Total Earnings: <b>₹0</b></span>
        <span>⏰ IST Time: <b>12:17:09 pm</b></span>

        {/* Withdraw Button */}
        <button
          onClick={onWithdrawalClick}
          className="hover:underline cursor-pointer text-red-800 font-semibold"
        >
          🏦 Withdraw Money
        </button>

        {/* Referral Button */}
        <button
          onClick={onReferralClick}
          className="hover:underline cursor-pointer text-blue-900 font-semibold"
        >
          🎁 Refer & Earn
        </button>
      </div>
    </div>
  );
};

export default Navbar;
