import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { IoIosArrowBack } from "react-icons/io";
import { HiOutlineMail } from "react-icons/hi";
import { useForgotPasswordMutation } from "../../../redux/features/auth/authApi";
import { toast } from "sonner";

const ForgetPassword = () => {
  const navigate = useNavigate();
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email) { setError("Please enter your email address."); return; }

    try {
      const res = await forgotPassword({ email }).unwrap();
      toast.success(res?.message || "Verification code sent! Check your email.");
      navigate(`/auth/otp/${encodeURIComponent(email)}`);
    } catch (err) {
      const msg =
        err?.data?.message ||
        err?.data?.error   ||
        "Could not send verification code. Please check the email and try again.";
      setError(msg);
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50">

      {/* Left illustration panel */}
      <div className="hidden lg:flex flex-1 items-center justify-center bg-gradient-to-br from-[#fffbea] to-[#fff3b0] px-12">
        <div className="text-center max-w-sm">
          <img src="/Auth/login.png" alt="Forgot password" className="w-full max-w-xs mx-auto drop-shadow-lg" />
          <h2 className="text-2xl font-bold text-gray-800 mt-6">Reset Your Password</h2>
          <p className="text-gray-500 text-sm mt-2">We'll send a 6-digit code to your email.</p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">

          {/* Back link */}
          <Link to="/auth/login" className="inline-flex items-center gap-1.5 text-gray-500 hover:text-gray-800 text-sm font-medium mb-6 transition-colors">
            <IoIosArrowBack size={18} /> Back to Login
          </Link>

          {/* Heading */}
          <div className="mb-7">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Forgot Password?</h1>
            <p className="text-gray-500 text-sm mt-1.5 leading-relaxed">
              Enter the email associated with your account and we'll send a 6-digit verification code.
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
              <div className="mb-6">
                <label className="font-semibold text-gray-700 block mb-1.5 text-sm" htmlFor="email">
                  Email Address
                </label>
                <div className="flex items-center border border-gray-200 rounded-xl px-3 gap-2 bg-gray-50 focus-within:border-[#fecd38] focus-within:ring-2 focus-within:ring-[#fecd38]/20 transition-all">
                  <HiOutlineMail className="text-gray-400 text-lg shrink-0" />
                  <input
                    id="email"
                    type="email"
                    placeholder="admin@example.com"
                    value={email}
                    onChange={(e) => { setError(""); setEmail(e.target.value); }}
                    required
                    autoComplete="email"
                    className="w-full py-2.5 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-[#fecd38] hover:bg-yellow-400 text-gray-900 font-bold rounded-xl transition-colors disabled:opacity-60 disabled:cursor-not-allowed text-sm shadow-sm"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-gray-900/30 border-t-gray-900 rounded-full animate-spin" />
                    Sending code...
                  </span>
                ) : "Send Verification Code"}
              </button>
            </form>

            <p className="text-center text-gray-500 text-sm mt-6">
              Remember your password?{" "}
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

export default ForgetPassword;
