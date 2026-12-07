import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { API_URL } from "../../util/api";
import { useSeo } from "../../hooks/useSeo";
import Footer from "../../components/Dashboard/Footer";
import "react-toastify/dist/ReactToastify.css";
import "../../styles/auth.scss";

function ResendVerification() {
  useSeo({
    title: "Resend verification · Calendar Money",
    description: "Request a new verification link for your Calendar Money account.",
    path: "/resend-verification",
  });

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const toastConfig = {
    position: "top-center" as const,
    autoClose: 2500,
    hideProgressBar: true,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email || loading) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/resend-verification`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        const msg =
          typeof data === "string"
            ? data
            : data?.message || "Could not resend the verification email";
        toast.error(msg, toastConfig);
        return;
      }

      setSent(true);
      toast.success("Check your inbox for the verification link", toastConfig);
    } catch (error) {
      console.error("Resend verification error:", error);
      toast.error("Network error or server is unreachable", toastConfig);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-main">
      <header className="landing-nav">
        <Link to="/" className="landing-brand">
          <img src="/favicon.svg" alt="" className="brand-mark" />
          <span className="brand-name">Calendar Money</span>
        </Link>
        <div className="landing-nav-cta">
          <Link to="/login" className="btn btn-primary">
            Log in
          </Link>
        </div>
      </header>
      <div className="container">
        <fieldset id="resend_verification" className="fieldset">
          <legend className="legend">Resend verification email ✉️</legend>
          {sent ? (
            <p className="auth-message">
              If an account with <strong>{email}</strong> exists and is not
              verified, we sent a new link. It is valid for 24 hours.
            </p>
          ) : (
            <>
              <p className="auth-message">
                Enter the email you registered with and we will send a fresh
                verification link.
              </p>
              <div className="input-container">
                <label htmlFor="email-address" className="label">
                  Email
                </label>
                <input
                  onChange={(event) => setEmail(event.target.value)}
                  value={email}
                  type="email"
                  name="email-address"
                  id="email-address"
                  className="input"
                  autoComplete="email"
                  onKeyDown={(event) => {
                    if (event.key === "Enter") onSubmit(event);
                  }}
                />
              </div>
            </>
          )}
        </fieldset>
        {!sent && (
          <div className="submit-container">
            <button
              onClick={onSubmit}
              type="submit"
              className="submit-button"
              disabled={!email || loading}
            >
              {loading ? "Sending…" : "Resend link"}
            </button>
          </div>
        )}
        <div className="add-button">
          <Link to="/login" className="add">
            Back to log in
          </Link>
        </div>
      </div>
      <Footer />
    </main>
  );
}

export default ResendVerification;
