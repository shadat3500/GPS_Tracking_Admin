import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { IoIosArrowBack } from "react-icons/io";
import { HiOutlineLockClosed, HiEye, HiEyeOff } from "react-icons/hi";
import { useResetPasswordMutation } from "../../../redux/features/auth/authApi";
import { toast } from "sonner";

const PasswordField = ({ label, placeholder, value, onChange, autoComplete }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="mb-5">
      <label className="font-semibold text-gray-700 block mb-1.5 text-sm">{label}</label>
      <div className="flex items-center border border-gray-200 rounded-xl px-3 gap-2 bg-gray-50 focus-within:border-[#fecd38] focus-within:ring-2 focus-within:ring-[#fecd38]/20 transition-all">
        <HiOutlineLockClosed className="text-gray-400 text-lg shrink-0" />
        <input
          type={show ? "text" : "password"}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          required
          className="w-full py-2.5 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none text-sm"
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className="text-gray-400 hover:text-gray-600 transition-colors shrink-0"
        >
          {show ? <HiEyeOff size={18} /> : <HiEye size={18} />}
        </button>
      </div>
    </div>
  );
};

const NewPassword = () => {
  const navigate  = useNavigate();
  const { email } = useParams();
  const decodedEmail = decodeURIComponent(email || "");

  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  const [password,        setPassword]        = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error,           setError]           = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!password || !confirmPassword) {
      setError("Both fields are required.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      // Server validates body: { email, password }
      const res = await resetPassword({
        email:    decodedEmail,
        password,
      }).unwrap();

      toast.success(res?.message || "Password updated! Please log in.");
      navigate("/auth/login");
    } catch (err) {
      const msg =
        err?.data?.message ||
        err?.data?.error   ||
        "Failed to reset password. Please try again.";
      setError(msg);
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50">

      {/* Left illustration */}
      <div className="hidden lg:flex flex-1 items-center justify-center bg-gradient-to-br from-[#fffbea] to-[#fff3b0] px-12">
        <div className="text-center max-w-sm">
          <img src="/Auth/login.png" alt="Reset password" className="w-full max-w-xs mx-auto drop-shadow-lg" />
          <h2 className="text-2xl font-bold text-gray-800 mt-6">Create New Password</h2>
          <p className="text-gray-500 text-sm mt-2">Choose a strong password for your account.</p>
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">

          <Link to="/auth/login" className="inline-flex items-center gap-1.5 text-gray-500 hover:text-gray-800 text-sm font-medium mb-6 transition-colors">
            <IoIosArrowBack size={18} /> Back to Login
          </Link>

          <div className="mb-7">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">New Password</h1>
            <p className="text-gray-500 text-sm mt-1.5">
              Set a new password for{" "}
              <span className="font-semibold text-gray-800 break-all">{decodedEmail}</span>
            </p>
          </div>

          {/* Card */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-7 sm:p-9">

            {/* Error */}
            {error && (
              <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-start gap-2">
                <span className="shrink-0">⚠</span><span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <PasswordField
                label="New Password"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => { setError(""); setPassword(e.target.value); }}
                autoComplete="new-password"
              />

              <PasswordField
                label="Confirm New Password"
                placeholder="Re-enter your new password"
                value={confirmPassword}
                onChange={(e) => { setError(""); setConfirmPassword(e.target.value); }}
                autoComplete="new-password"
              />

              {/* Password strength */}
              {password && (
                <div className="flex gap-1 mb-4 -mt-3">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${
                      password.length >= (i + 1) * 2
                        ? password.length >= 10 ? "bg-green-500" : password.length >= 6 ? "bg-yellow-400" : "bg-red-400"
                        : "bg-gray-200"
                    }`} />
                  ))}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-[#fecd38] hover:bg-yellow-400 text-gray-900 font-bold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm shadow-sm mt-1"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-gray-900/30 border-t-gray-900 rounded-full animate-spin" />
                    Updating password...
                  </span>
                ) : "Update Password"}
              </button>
            </form>

            <p className="text-center text-gray-500 text-sm mt-6">
              Back to{" "}
              <Link to="/auth/login" className="text-[#ca9a00] hover:text-[#fecd38] font-semibold transition-colors">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewPassword;
