import React, { useEffect, useState, useMemo } from 'react';

const BASE_URL = (import.meta.env.VITE_BASE_URL || '').replace(/\/+$/, '');

const Referal = () => {
  const [referralCode, setReferralCode] = useState('');
  const [friendName, setFriendName] = useState('');
  const [friendEmail, setFriendEmail] = useState('');
  const [friendPhone, setFriendPhone] = useState('');
  const [sharingReferralCode, setSharingReferralCode] = useState('');
  const [loadingCode, setLoadingCode] = useState(false);
  const [sharingStatus, setSharingStatus] = useState('');
  const token = useMemo(() => localStorage.getItem('authToken') || '', []);

  useEffect(() => {
    const fromQuery = new URLSearchParams(window.location.search).get('code')?.trim() || '';
    if (fromQuery) {
      setReferralCode(fromQuery);
      localStorage.setItem('activeReferralCode', fromQuery);
      return;
    }

    const fromLS = localStorage.getItem('activeReferralCode') || '';
    if (fromLS) {
      setReferralCode(fromLS);
      return;
    }

    // Fetch referral code from API
    const fetchCode = async () => {
      if (!BASE_URL) return;
      try {
        setLoadingCode(true);
        const url = `${BASE_URL}/referral/share?ngrok-skip-browser-warning=true&_=${Date.now()}`;
        const res = await fetch(url, {
          headers: {
            Accept: 'application/json',
            'ngrok-skip-browser-warning': 'true',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          cache: 'no-store',
        });
        const ctype = res.headers.get('content-type')?.toLowerCase() || '';
        const data = ctype.includes('application/json') ? await res.json() : null;
        if (!res.ok) throw new Error(data?.message || 'Failed to fetch referral code');

        const code =
          data?.referralCode ||
          data?.data?.referralCode ||
          data?.user?.referralCode ||
          '';

        if (code) {
          setReferralCode(code);
          localStorage.setItem('activeReferralCode', code);
        }
      } catch {
        // Ignore the error, fallback to empty referral code
      } finally {
        setLoadingCode(false);
      }
    };

    fetchCode();
  }, [token]);

  // Handle sharing referral
  const handleShareReferral = async () => {
    if (!friendName || !friendEmail || !friendPhone || !sharingReferralCode) {
      setSharingStatus('Please fill all the details.');
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/referral/share`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          friendName,
          friendEmail,
          friendPhone,
          referralCode: sharingReferralCode,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data?.message || 'Failed to share referral');

      setSharingStatus('Referral shared successfully!');
      setFriendName('');
      setFriendEmail('');
      setFriendPhone('');
      setSharingReferralCode('');
    } catch (error) {
      setSharingStatus(error.message || 'Something went wrong.');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referralCode || '');
      alert('Referral code copied!');
    } catch {
      alert('Could not copy. Please select & copy manually.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center py-8 px-4">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-lg border border-yellow-300 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-cyan-700 to-blue-700 text-white py-4 text-center font-bold text-lg">
          🎁 Refer & Earn Amazing Rewards!
          <p className="text-sm font-normal">
            Invite friends and earn exclusive rewards from smartwatches to iPhone 16 Pro Max
          </p>
        </div>

        {/* Referral Progress */}
        <div className="bg-yellow-400 p-6">
          <h2 className="font-bold text-lg mb-4">📊 Your Referral Progress</h2>
          <div className="grid grid-cols-2 gap-4 text-center font-semibold">
            <div className="bg-white rounded-xl shadow p-4">
              <p className="text-xl">0</p>
              <p>Successful Referrals</p>
            </div>
            <div className="bg-white rounded-xl shadow p-4">
              <p className="text-xl">Smartwatch (₹5,000)</p>
              <p>Next Reward</p>
            </div>
          </div>
          <div className="mt-4 text-center">
            <p className="font-medium">3 Referrals Invited</p>
            <div className="w-full bg-white rounded-full h-3 mt-2">
              <div className="bg-green-500 h-3 w-1/3 rounded-full"></div>
            </div>
            <p className="mt-2 text-sm">Progress to Next Reward</p>
          </div>
        </div>

        {/* Referral Code (now dynamic) */}
        <div className="bg-red-700 text-white p-6 text-center">
          <h2 className="font-bold">🔗 Your Referral Code</h2>
          <p className="text-lg font-mono my-2">
            {loadingCode ? 'loading...' : (referralCode || '—')}
          </p>
          <button
            className={`bg-yellow-400 text-black font-semibold px-4 py-2 rounded-lg ${!referralCode ? 'opacity-60 cursor-not-allowed' : ''}`}
            onClick={handleCopy}
            disabled={!referralCode}
          >
            📋 Copy Code
          </button>
        </div>

        {/* Refer a Friend Section */}
        <div className="bg-yellow-400 p-6">
          <h2 className="text-center font-bold text-lg mb-4">📩 Refer a Friend</h2>
          <div className="bg-white p-4 rounded-xl shadow">
            <p className="font-medium mb-4 text-center">✨ Easy Referral Process!</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Friend's Full Name"
                className="border p-2 rounded-lg w-full"
                value={friendName}
                onChange={(e) => setFriendName(e.target.value)}
              />
              <input
                type="email"
                placeholder="friend@example.com"
                className="border p-2 rounded-lg w-full"
                value={friendEmail}
                onChange={(e) => setFriendEmail(e.target.value)}
              />
              <input
                type="tel"
                placeholder="10-digit phone number"
                className="border p-2 rounded-lg w-full"
                value={friendPhone}
                onChange={(e) => setFriendPhone(e.target.value)}
              />
              <input
                type="text"
                placeholder="Referral Code"
                className="border p-2 rounded-lg w-full md:col-span-2"
                value={sharingReferralCode}
                onChange={(e) => setSharingReferralCode(e.target.value)}
              />
            </div>
            <div className="flex justify-center gap-4 mt-4">
              <button
                onClick={handleShareReferral}
                className="bg-blue-900 text-white px-4 py-2 rounded-lg"
              >
                📤 Share Referral
              </button>
            </div>
            {sharingStatus && (
              <div className={`mt-4 text-center ${sharingStatus.includes('success') ? 'text-green-500' : 'text-red-500'}`}>
                {sharingStatus}
              </div>
            )}
          </div>
        </div>

        {/* My Referrals */}
        <div className="p-6">
          <h2 className="font-bold text-lg mb-2">👥 My Referrals</h2>
          <p className="text-center text-gray-500">
            No referrals yet. Start inviting friends!
          </p>
        </div>
      </div>
    </div>
  );
};

export default Referal;
