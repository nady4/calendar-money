import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { API_URL } from "../../util/api";
import { useSeo } from "../../hooks/useSeo";
import Footer from "../../components/Dashboard/Footer";
import "react-toastify/dist/ReactToastify.css";
import "../../styles/auth.scss";

function ResetPassword() {
  useSeo({
    title: "Reset password · Calendar Money",
    description: "Choose a new password for your Calendar Money account.",
    path: "/reset-password",
  });

  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const toastConfig = {
    position: "top-center" as const,
    autoClose: 2500,
    hideProgressBar: true,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
  };

  const isValidPassword =
    password.length >= 8 && /(?=.*[a-zA-Z])(?=.*\d)/.test(password);
  const passwordsMatch = password === confirmPassword;
  const canSubmit =
    Boolean(token) &&
    isValidPassword &&
    passwordsMatch &&
    confirmPassword.length > 0 &&
    !loading;

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/reset-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token, password }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const msg =
          typeof data === "string"
            ? data
            : data?.error || data?.message || "Could not reset the password";
        toast.error(msg, toastConfig);
        return;
      }

      setDone(true);
      toast.success("Password reset. You can log in now", toastConfig);
      setTimeout(() => navigate("/login"), 1500);
    } catch (error) {
      console.error("Reset password error:", error);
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
        <fieldset id="reset_password" className="fieldset">
          <legend className="legend">Choose a new password 🔒</legend>
          {!token ? (
            <p className="auth-message">
              This reset link is missing its token. Request a new link from the{" "}
              <Link to="/forgot-password" className="auth-inline-link">
                forgot password
              </Link>{" "}
              page.
            </p>
          ) : done ? (
            <p className="auth-message">
              Your password has been updated. Redirecting you to log in…
            </p>
          ) : (
            <>
              <p className="auth-message">
                Pick something at least 8 characters long with a letter and a
                number.
              </p>
              <div className="input-container">
                <label htmlFor="password" className="label">
                  New password
                </label>
                <input
                  onChange={(event) => setPassword(event.target.value)}
                  value={password}
                  type="password"
                  name="password"
                  id="password"
                  className="input"
                  autoComplete="new-password"
                />
              </div>
              <div className="input-container">
                <label htmlFor="confirm-password" className="label">
                  Confirm new password
                </label>
                <input
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  value={confirmPassword}
                  type="password"
                  name="confirm-password"
                  id="confirm-password"
                  className="input"
                  autoComplete="new-password"
                  onKeyDown={(event) => {
                    if (event.key === "Enter") onSubmit(event);
                  }}
                />
              </div>
              {confirmPassword.length > 0 && !passwordsMatch && (
                <p className="auth-error">Passwords do not match.</p>
              )}
            </>
          )}
        </fieldset>
        {token && !done && (
          <div className="submit-container">
            <button
              onClick={onSubmit}
              type="submit"
              className="submit-button"
              disabled={!canSubmit}
            >
              {loading ? "Saving…" : "Reset password"}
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

export default ResetPassword;
