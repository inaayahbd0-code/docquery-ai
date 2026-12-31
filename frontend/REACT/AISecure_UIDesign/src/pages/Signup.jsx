import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registeruser } from "../services/auth";
import AuthLayout, { inputClass, buttonClass } from "../components/AuthLayout";

const fields = [
  { name: "fullname", label: "Name", type: "text", placeholder: "Your name" },
  { name: "email", label: "Email", type: "email", placeholder: "you@example.com" },
  { name: "position", label: "Position", type: "text", placeholder: "e.g. Student" },
  { name: "username", label: "Username", type: "text", placeholder: "Min. 3 characters", minLength: 3 },
  { name: "password", label: "Password", type: "password", placeholder: "Min. 8 characters", minLength: 8 },
  { name: "confirm", label: "Confirm Password", type: "password", placeholder: "Repeat password" },
];

const Signup = () => {
  const [form, setForm] = useState({
    fullname: "", email: "", position: "", username: "", password: "", confirm: "",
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
    <AuthLayout title="Create your account" subtitle="It only takes a minute.">
      <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
        {fields.map(({ label, ...props }) => (
          <label
            key={props.name}
            className={`block text-sm text-slate-300 ${["fullname", "email"].includes(props.name) ? "sm:col-span-2" : ""}`}
          >
            {label}
            <input
              {...props}
              required
              value={form[props.name]}
              onChange={(e) => setForm({ ...form, [props.name]: e.target.value })}
              className={`${inputClass} mt-1`}
            />
          </label>
        ))}

        {error && (
          <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300 sm:col-span-2">
            {error}
          </p>
        )}

        <button type="submit" disabled={loading} className={`${buttonClass} sm:col-span-2`}>
          {loading ? "Creating account..." : "Sign up"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        Already have an account?{" "}
        <Link to="/" className="font-medium text-cyan-400 hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Signup;
