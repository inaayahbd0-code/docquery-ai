import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registeruser } from "../services/auth";

const fields = [
  { name: "full_name", label: "Name", type: "text", placeholder: "Enter your name..." },
  { name: "email", label: "Email", type: "email", placeholder: "Enter your email..." },
  { name: "position", label: "Position", type: "text", placeholder: "Enter your position..." },
  { name: "username", label: "Username", type: "text", placeholder: "Choose a username...", minLength: 3 },
  { name: "password", label: "Password", type: "password", placeholder: "Enter your password...", minLength: 8 },
  { name: "confirm", label: "Confirm Password", type: "password", placeholder: "Confirm your password..." },
];

const Signup = () => {
  const [form, setForm] = useState({
    full_name: "", email: "", position: "", username: "", password: "", confirm: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const { confirm, ...data } = form;
    if (data.password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await registeruser(data);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(typeof detail === "string" ? detail : "Sign up failed. Check your details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-indigo-950 flex justify-center items-center">
      <form
        onSubmit={handleSubmit}
        className="w-[520px] my-10 bg-indigo-950 border-2 shadow-2xl rounded-xl p-10 flex flex-col gap-5 transition-all duration-300 hover:shadow-[0_0_20px_#22d3ee]"
      >
        <h1 className="text-3xl font-semibold text-indigo-100 text-center mb-2">
          Create a New Account
        </h1>

        {fields.map(({ label, ...props }) => (
          <div key={props.name} className="flex flex-col gap-1">
            <label className="text-indigo-100">{label}</label>
            <input
              {...props}
              required
              value={form[props.name]}
              onChange={(e) => setForm({ ...form, [props.name]: e.target.value })}
              className="w-full p-3 rounded bg-slate-200 text-black italic border-2 border-indigo-700 transition-all duration-200 hover:scale-[1.02] focus:outline-none"
            />
          </div>
        ))}

        {error && <p className="text-red-300 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-4 w-full bg-cyan-500 text-white font-semibold py-3 rounded-lg transition-all duration-300 hover:bg-cyan-400 hover:scale-[1.02]"
        >
          {loading ? "Creating account..." : "Sign Up"}
        </button>

        <p className="text-indigo-200 text-center">
          Already have an account? <Link to="/" className="text-cyan-400 underline">Log in</Link>
        </p>
      </form>
    </div>
  );
};

export default Signup;