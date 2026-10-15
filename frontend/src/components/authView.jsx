import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const API_BASE = "http://127.0.0.1:8000";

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
      const response = await fetch(`${API_BASE}/auth/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          email,
          first_name: firstName,
          last_name: lastName,
          password,
          role: "user",
          phone_number: phoneNumber,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Sign up failed. Please try again.");
      }

      // Automatically sign in the user after creating account
      const formData = new URLSearchParams();
      formData.append("username", username);
      formData.append("password", password);
      await login(formData);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        maxWidth: "400px",
        margin: "60px auto",
        padding: "32px",
        background: "#ffffff",
        borderRadius: "14px",
        boxShadow: "0 4px 18px rgba(0,0,0,0.08)",
      }}
    >
      <h2 style={{ textAlign: "center", marginBottom: "8px", color: "#111827" }}>
        {isRegister ? "Create Account" : "Sign In"}
      </h2>
      <p style={{ textAlign: "center", color: "#6b7280", fontSize: "0.85rem", marginBottom: "20px" }}>
        {isRegister
          ? "Register to track your schedule & timeblocks"
          : "Enter your credentials to enter your workspace"}
      </p>

      {errorMsg && (
        <p style={{ color: "#ef4444", background: "#fef2f2", padding: "8px", borderRadius: "6px", fontSize: "0.85rem", textAlign: "center", marginBottom: "14px" }}>
          {errorMsg}
        </p>
      )}

      {successMsg && (
        <p style={{ color: "#10b981", background: "#ecfdf5", padding: "8px", borderRadius: "6px", fontSize: "0.85rem", textAlign: "center", marginBottom: "14px" }}>
          {successMsg}
        </p>
      )}

      <form
        onSubmit={isRegister ? handleRegister : handleLogin}
        style={{ display: "flex", flexDirection: "column", gap: "12px" }}
      >
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          style={{ padding: "10px", borderRadius: "8px", border: "1px solid #d1d5db" }}
        />

        {isRegister && (
          <>
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ padding: "10px", borderRadius: "8px", border: "1px solid #d1d5db" }}
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
              <input
                type="text"
                placeholder="First name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                style={{ padding: "10px", borderRadius: "8px", border: "1px solid #d1d5db" }}
              />
              <input
                type="text"
                placeholder="Last name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                style={{ padding: "10px", borderRadius: "8px", border: "1px solid #d1d5db" }}
              />
            </div>
            <input
              type="tel"
              placeholder="Phone number"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              required
              style={{ padding: "10px", borderRadius: "8px", border: "1px solid #d1d5db" }}
            />
          </>
        )}

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ padding: "10px", borderRadius: "8px", border: "1px solid #d1d5db" }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "11px",
            borderRadius: "8px",
            background: "#111827",
            color: "#fff",
            border: "none",
            cursor: "pointer",
            fontWeight: "600",
            marginTop: "6px",
          }}
        >
          {loading ? "Processing..." : isRegister ? "Sign Up" : "Log In"}
        </button>
      </form>

      <div style={{ textAlign: "center", marginTop: "16px" }}>
        <button
          type="button"
          onClick={() => {
            setIsRegister(!isRegister);
            setErrorMsg("");
            setSuccessMsg("");
          }}
          style={{ background: "transparent", border: "none", color: "#4f46e5", cursor: "pointer", fontSize: "0.85rem", fontWeight: "500" }}
        >
          {isRegister ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
        </button>
      </div>
    </div>
  );
}

export default AuthView;