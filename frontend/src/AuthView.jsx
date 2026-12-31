import { useState } from "react";
import { useAuth } from "./context/AuthContext";
import { registerUser } from "./api/client";

function AuthView() {
  const { login } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Form Fields
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    const formData = new URLSearchParams();
    formData.append("username", username);
    formData.append("password", password);

    try {
      await login(formData);
    } catch (err) {
      setErrorMsg(err.message || "Invalid username or password");
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    try {
      await registerUser({
        username,
        email,
        first_name: firstName,
        last_name: lastName,
        password,
        role: "user",
        phone_number: phoneNumber,
      });

      // Automatically sign in the user after creating account
      const formData = new URLSearchParams();
      formData.append("username", username);
      formData.append("password", password);
      await login(formData);
    } catch (err) {
      setErrorMsg(err.message || "Sign up failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-card">
      <h2 className="auth-title">
        {isRegister ? "Create Account" : "Sign In"}
      </h2>
      <p className="auth-subtitle">
        {isRegister
          ? "Register to track your schedule & timeblocks"
          : "Enter your credentials to enter your workspace"}
      </p>

      {errorMsg && (
        <p className="auth-message auth-message-error">
          {errorMsg}
        </p>
      )}

      {successMsg && (
        <p className="auth-message auth-message-success">
          {successMsg}
        </p>
      )}

      <form
        onSubmit={isRegister ? handleRegister : handleLogin}
        className="auth-form"
      >
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          className="auth-input"
        />

        {isRegister && (
          <>
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="auth-input"
            />
            <div className="auth-name-grid">
              <input
                type="text"
                placeholder="First name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                className="auth-input"
              />
              <input
                type="text"
                placeholder="Last name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                className="auth-input"
              />
            </div>
            <input
              type="tel"
              placeholder="Phone number"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              required
              className="auth-input"
            />
          </>
        )}

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="auth-input"
        />

        <button
          type="submit"
          disabled={loading}
          className="button auth-submit"
        >
          {loading ? "Processing..." : isRegister ? "Sign Up" : "Log In"}
        </button>
      </form>

      <div className="auth-switch">
        <button
          type="button"
          onClick={() => {
            setIsRegister(!isRegister);
            setErrorMsg("");
            setSuccessMsg("");
          }}
          className="auth-switch-button"
        >
          {isRegister ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
        </button>
      </div>
    </div>
  );
}

export default AuthView;