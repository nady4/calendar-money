import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { API_URL } from "../../util/api";
import { useSeo } from "../../hooks/useSeo";
import Footer from "../../components/Dashboard/Footer";
import "../../styles/auth.scss";

type Status = "loading" | "success" | "error";

function VerifyEmail() {
  useSeo({
    title: "Verify email · Calendar Money",
    description: "Confirm your email address to activate your Calendar Money account.",
    path: "/verify-email",
  });

  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<Status>(token ? "loading" : "error");
  const [message, setMessage] = useState(
    token ? "" : "This verification link is missing its token."
  );
  const started = useRef(false);

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;

    const verify = async () => {
      try {
        const response = await fetch(`${API_URL}/verify-email`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ token }),
        });

        const data = await response.json().catch(() => null);

        if (!response.ok) {
          setStatus("error");
          setMessage(
            typeof data === "string"
              ? data
              : data?.error ||
                  data?.message ||
                  "This verification link is invalid or has expired."
          );
          return;
        }

        setStatus("success");
        setMessage(
          typeof data === "string"
            ? data
            : data?.message || "Your email has been verified."
        );
      } catch (error) {
        console.error("Verify email error:", error);
        setStatus("error");
        setMessage("Network error or server is unreachable.");
      }
    };

    verify();
  }, [token]);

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
        <fieldset id="verify_email" className="fieldset">
          <legend className="legend">
            {status === "success"
              ? "Email verified ✅"
              : status === "error"
                ? "Verification failed"
                : "Verifying your email…"}
          </legend>
          <p className={status === "error" ? "auth-error" : "auth-message"}>
            {status === "loading" ? "Hang tight, this only takes a moment." : message}
          </p>
        </fieldset>
        <div className="add-button">
          <Link to="/login" className="add">
            {status === "success" ? "Continue to log in" : "Back to log in"}
          </Link>
        </div>
      </div>
      <Footer />
    </main>
  );
}

export default VerifyEmail;
