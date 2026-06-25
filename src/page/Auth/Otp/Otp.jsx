import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { IoIosArrowBack } from "react-icons/io";
import OTPInput from "react-otp-input";
import { useVerifyEmailMutation, useForgotPasswordMutation } from "../../../redux/features/auth/authApi";
import { toast } from "sonner";

const RESEND_SECONDS = 60;

const Otp = () => {
  const navigate  = useNavigate();
  const { email } = useParams();
  const decodedEmail = decodeURIComponent(email || "");

  const [verifyOtp,       { isLoading: verifying }]  = useVerifyEmailMutation();
  const [forgotPassword,  { isLoading: resending }]   = useForgotPasswordMutation();

  const [otp,       setOtp]       = useState("");
  const [error,     setError]     = useState("");
  const [countdown, setCountdown] = useState(RESEND_SECONDS);
  const [canResend, setCanResend] = useState(false);

  // countdown timer
  useEffect(() => {
    if (countdown <= 0) { setCanResend(true); return; }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleVerify = async () => {
    if (otp.length < 6) { setError("Please enter all 6 digits."); return; }
    setError("");
    try {
      // Server validates body: { email, code }
      const res = await verifyOtp({ email: decodedEmail, code: otp }).unwrap();
      toast.success(res?.message || "OTP verified!");
      navigate(`/auth/new-password/${encodeURIComponent(decodedEmail)}`);
    } catch (err) {
      const msg =
        err?.data?.message ||
        err?.data?.error   ||
        "Invalid or expired OTP. Please try again.";
      setError(msg);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    setError("");
    try {
      await forgotPassword({ email: decodedEmail }).unwrap();
      toast.success("New verification code sent!");
      setOtp("");
      setCountdown(RESEND_SECONDS);
      setCanResend(false);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to resend code.");
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50">

      {/* Left illustration */}
      <div className="hidden lg:flex flex-1 items-center justify-center bg-gradient-to-br from-[#fffbea] to-[#fff3b0] px-12">
        <div className="text-center max-w-sm">
          <img src="/Auth/login.png" alt="OTP verification" className="w-full max-w-xs mx-auto drop-shadow-lg" />
          <h2 className="text-2xl font-bold text-gray-800 mt-6">Check Your Email</h2>
          <p className="text-gray-500 text-sm mt-2">We sent a 6-digit code to your inbox.</p>
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">

          <Link to="/auth/forget-password" className="inline-flex items-center gap-1.5 text-gray-500 hover:text-gray-800 text-sm font-medium mb-6 transition-colors">
            <IoIosArrowBack size={18} /> Back
          </Link>

          <div className="mb-7">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Verify OTP</h1>
            <p className="text-gray-500 text-sm mt-1.5">
              Enter the 6-digit code sent to{" "}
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

            {/* OTP input */}
            <div className="flex justify-center mb-8">
              <OTPInput
                value={otp}
                onChange={(val) => { setOtp(val); setError(""); }}
                numInputs={6}
                renderInput={(props) => (
                  <input
                    {...props}
                    className="!w-11 !h-12 mx-1.5 bg-gray-50 border-b-2 border-gray-300 focus:border-[#fecd38] text-gray-900 text-xl font-bold text-center outline-none transition-colors rounded-t-md"
                  />
                )}
              />
            </div>

            {/* Verify Button */}
            <button
              onClick={handleVerify}
              disabled={verifying || otp.length < 6}
              className="w-full py-3 bg-[#fecd38] hover:bg-yellow-400 text-gray-900 font-bold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm shadow-sm"
            >
              {verifying ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-gray-900/30 border-t-gray-900 rounded-full animate-spin" />
                  Verifying...
                </span>
              ) : "Verify Code"}
            </button>

            {/* Resend */}
            <div className="flex items-center justify-between mt-5">
              <p className="text-gray-500 text-sm">Didn't receive the code?</p>
              {canResend ? (
                <button
                  onClick={handleResend}
                  disabled={resending}
                  className="text-[#ca9a00] hover:text-[#fecd38] text-sm font-semibold transition-colors disabled:opacity-50"
                >
                  {resending ? "Sending..." : "Resend Code"}
                </button>
              ) : (
                <span className="text-gray-400 text-sm">
                  Resend in <span className="text-gray-700 font-semibold">{countdown}s</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Otp;
