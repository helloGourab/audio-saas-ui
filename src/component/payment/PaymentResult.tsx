import PublicHeader from "../PublicHeader";
import { Check, X } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../landing/listen.css";

export default function PaymentResult({ success }: { success: boolean }) {
  const navigate = useNavigate();
  const [count, setCount] = useState(5);
  useEffect(() => {
    const timer = setInterval(() => setCount((n) => n - 1), 1000);
    const redirect = setTimeout(() => navigate("/"), 5000);
    return () => {
      clearInterval(timer);
      clearTimeout(redirect);
    };
  }, [navigate]);
  return (
    <div className="public-surface">
      <PublicHeader />
      <main className="listen listen-page">
        <div className="listen-proof payment">
          <div className="payment-disc">
            <span className={success ? "bg-spotify-green" : "bg-orange-200"}>
              {success ? <Check weight="bold" /> : <X weight="bold" />}
            </span>
          </div>
          <h1>{success ? "Payment successful" : "Payment canceled"}</h1>
          <p className="listen-bio">
            {success
              ? "Thanks for subscribing. Your account has been upgraded."
              : "Your payment didn’t go through. Your plan hasn’t changed."}
          </p>
          <Link className="listen-btn primary mt-6 mb-3" to="/">
            Return home
          </Link>
          <small>
            Returning home in {count} {count === 1 ? "second" : "seconds"}
          </small>
        </div>
      </main>
    </div>
  );
}
