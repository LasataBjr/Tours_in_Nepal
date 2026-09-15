import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../../../api/axios";

export default function PaymentSuccess() {
    const [searchParams] = useSearchParams();

    const [status, setStatus] = useState("verifying");
    const [message, setMessage] = useState("Verifying your payment...");
    
    // Prevent double execution in React Strict Mode
    const isVerifying = useRef(false);

    useEffect(() => {
        const verifyPayment = async () => {
            // If already triggered, halt immediately
            //This guarantees that even if React mounts the component twice in development,
            // only the first call hits your backend API
            if (isVerifying.current) return;
            isVerifying.current = true;

            try {
                const data = searchParams.get("data");

                if (!data) {
                    setStatus("error");
                    setMessage("Payment callback data was not received.");
                    return;
                }

                const response = await api.post("/v1/payments/verify", { data });

                console.log("Payment verification response:", response.data);

                if (response.data.success) {
                    setStatus("success");
                    setMessage(
                        "Payment verified successfully. Your booking is confirmed."
                    );
                } else {
                    setStatus("error");
                    setMessage(
                        response.data.message || "Payment verification failed."
                    );
                }
            } catch (error) {
                console.error("Payment verification error:", error);

                const errorMessage = error.response?.data?.message || "";

                // If backend already processed it on the first call, consider it a success
                if (errorMessage.toLowerCase().includes("already processed")) {
                    setStatus("success");
                    setMessage(
                        "Payment verified successfully. Your booking is confirmed."
                    );
                } else {
                    setStatus("error");
                    setMessage(errorMessage || "Unable to verify the payment.");
                }
            }
        };

        verifyPayment();
    }, []); // Empty dependency array ensures it runs once on mount

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
            <div className="w-full max-w-lg rounded-xl bg-white p-8 text-center shadow">
                {status === "verifying" && (
                    <>
                        <h1 className="mb-3 text-2xl font-bold text-slate-900">
                            Verifying Payment
                        </h1>
                        <p className="text-slate-600">
                            Please wait while we verify your payment with eSewa.
                        </p>
                    </>
                )}

                {status === "success" && (
                    <>
                        <h1 className="mb-3 text-2xl font-bold text-green-700">
                            Payment Successful
                        </h1>
                        <p className="text-slate-600">{message}</p>
                    </>
                )}

                {status === "error" && (
                    <>
                        <h1 className="mb-3 text-2xl font-bold text-red-700">
                            Payment Verification Failed
                        </h1>
                        <p className="text-slate-600">{message}</p>
                    </>
                )}
            </div>
        </div>
    );
}