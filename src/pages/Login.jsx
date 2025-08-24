import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const BASE_URL = (import.meta.env.VITE_BASE_URL || "").replace(/\/+$/, ""); // trim trailing slash

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState(""); // Now, the phone field will accept any text input
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // email ke "@" se pehle wale part ko human name bana do
  const emailToDisplayName = (addr) => {
    const prefix = (addr || "").split("@")[0] || "";
    const spaced = prefix.replace(/[._-]+/g, " ").trim(); // dot/underscore/hyphen -> space
    const titled = spaced.replace(/\b\w/g, (c) => c.toUpperCase()); // Title Case
    return titled || "User";
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${BASE_URL}/user/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, phone }),
      });

      // If server sent HTML (e.g., 404 page), avoid JSON parse crash
      const isJson =
        res.headers.get("content-type")?.toLowerCase().includes("application/json");

      if (!isJson) {
        const text = await res.text();
        throw new Error(
          `Server did not return JSON (${res.status}). ${text.slice(0, 120)}`
        );
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Login failed");
      }

      const displayName = emailToDisplayName(data.user?.email || email);

      localStorage.setItem("userEmail", data.user?.email || email);
      localStorage.setItem("displayName", displayName);
      localStorage.setItem("phone", data.user?.phone || phone);
      if (data.token) localStorage.setItem("authToken", data.token);

      // Admin check: Compare entered credentials with admin credentials
      const adminCredentials = {
        email: "admin@placifyconnect.com",
        phone: "placify@321",
      };

      // Check if entered credentials match the admin
      if (email === adminCredentials.email && phone === adminCredentials.phone) {
        navigate("/admin"); // Navigate to Admin page
      } else {
        navigate("/student"); // Navigate to User page
      }
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="h-screen flex items-center justify-center bg-cover bg-center"
      style={{ backgroundImage: "url('../src/assets/login-bg.png')" }}
    >
      <div className="bg-white/90 p-8 rounded-lg shadow-lg max-w-sm w-full">
        {/* Heading */}
        <div className="bg-blue-500 text-white text-center py-2 rounded-t-lg -mt-8 -mx-8 mb-6">
          <h2 className="text-lg font-semibold">Login Form</h2>
        </div>

        {/* Avatar */}
        <div className="flex justify-center mb-4">
          <div className="bg-blue-200 p-4 rounded-full">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-12 w-12 text-blue-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 12c2.21 0 4-1.79 4-4S14.21 4 12 4s-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
              />
            </svg>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-100 text-red-600 p-2 rounded mb-4 text-center">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email (e.g., sumit@placifyconnect.com)"
            className="w-full mb-4 p-2 border rounded"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />

          {/* Phone input - Now it will accept any text input */}
          <input
            type="text" // Allow text input
            placeholder="Phone (Enter admin phone or your phone)"
            className="w-full mb-4 p-2 border rounded"
            value={phone}
            onChange={(e) => setPhone(e.target.value)} // Allow any text input
            required
            autoComplete="tel"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-60 text-white p-2 rounded"
          >
            {loading ? "Logging in..." : "Log In"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
