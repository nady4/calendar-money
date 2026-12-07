import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { API_URL } from "../../util/api";
import { UserType } from "../../types.d";
import { useSeo } from "../../hooks/useSeo";
import Footer from "../../components/Dashboard/Footer";
import "react-toastify/dist/ReactToastify.css";
import "../../styles/auth.scss";

function Login({
  setUser,
}: {
  setUser: React.Dispatch<React.SetStateAction<UserType>>;
}) {
  useSeo({
    title: "Log in · Calendar Money",
    description:
      "Log in to Calendar Money and open your calendar of income, expenses, and projected balances.",
    path: "/login",
  });

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [needsVerification, setNeedsVerification] = useState(false);

  const toastConfig = {
    position: "top-center" as const,
    autoClose: 2000,
    hideProgressBar: true,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
  };

  const onUsernameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUsername(event.target.value);
  };
  const onPasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      event.preventDefault();
      onSubmitLogin();
    }
  };

  const onSubmitLogin = async () => {
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.token || !data?.user) {
        setNeedsVerification(
          response.status === 403 && data?.error === "Email not verified"
        );
        const msg =
          typeof data === "string"
            ? data
            : data?.message || data?.error || "Unexpected login error";
        toast.error(msg, toastConfig);
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setUser({
        id: data.user._id,
        username: data.user.username,
        email: data.user.email,
        password: data.user.password,
        transactions: data.user.transactions,
        categories: data.user.categories,
        loggedIn: true,
      });

      toast.success("Login successful", toastConfig);
    } catch (error) {
      console.error("Error during fetch:", error);
      toast.error("Network error or server is unreachable", toastConfig);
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
          <Link to="/register" className="btn btn-primary">
            Register
          </Link>
        </div>
      </header>
      <div className="container">
        <fieldset id="log_up" className="fieldset">
          <legend className="legend">Nice to see you again! 👋</legend>
          <div className="input-container">
            <label htmlFor="email-address" className="label">
              Username
            </label>
            <input
              onChange={onUsernameChange}
              type="email"
              name="email-address"
              id="email-address"
              className="input"
            />
          </div>
          <div className="input-container">
            <label htmlFor="password" className="label">
              Password
            </label>
            <input
              onChange={onPasswordChange}
              type="password"
              name="password"
              id="password"
              className="input"
              onKeyDown={handleKeyDown}
            />
          </div>
          <div className="forgot-row">
            <Link to="/forgot-password" className="forgot-link">
              Forgot password?
            </Link>
          </div>
          {needsVerification && (
            <p className="auth-message">
              Need a new verification link?{" "}
              <Link to="/resend-verification" className="auth-inline-link">
                Resend it
              </Link>
              .
            </p>
          )}
        </fieldset>
        <div className="submit-container">
          <button
            onClick={onSubmitLogin}
            type="submit"
            className="submit-button"
          >
            Log In
          </button>
        </div>
        <div className="add-button">
          <Link to="/register" className="add">
            Register
          </Link>
        </div>
      </div>
      <Footer />
    </main>
  );
}

export default Login;
