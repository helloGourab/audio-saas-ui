import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function PaymentSuccess() {
  const [countdown, setCountdown] = useState(5);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate("/");
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex items-center justify-center p-8">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 max-w-md w-full text-center space-y-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full filter blur-3xl pointer-events-none" />

        {/* Success Checkmark Circle Icon */}
        <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center text-3xl mx-auto text-green-400 font-extrabold">
          ✓
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-white">Payment Successful!</h2>
          <p className="text-sm text-gray-400 leading-relaxed">
            Thank you for subscribing. Your account has been upgraded.
          </p>
        </div>

        <div className="text-xs text-gray-500 font-medium">
          Redirecting to home page in <span className="font-bold text-indigo-400 font-mono text-sm">{countdown}</span> seconds...
        </div>

        <button
          onClick={() => navigate("/")}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition text-sm shadow-md cursor-pointer"
        >
          Return Home
        </button>
      </div>
    </div>
  );
}
