
import { useState } from "react";
import { submitManualPaymentProof } from "../services/paymentService";

export default function ManualPaymentForm({
    bookingReference,
    payment,
    onProofSubmitted,
}) {
    const [proofFile, setProofFile] = useState(null);
    const [transferReference, setTransferReference] = useState("");
    const [mtcn, setMtcn] = useState("");
    const [senderFullName, setSenderFullName] = useState("");
    const [senderCountry, setSenderCountry] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    if (!payment) return null;

    const method = payment.payment_method;
    const instructions = payment.instructions;

    const isWesternUnion = method === "western_union";

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!proofFile) {
            setError("Please select your payment receipt or proof file.");
            return;
        }

        const payload = {
            booking_reference: bookingReference,
            payment_reference: payment.payment_reference,
            proof_file: proofFile,
            transfer_reference: transferReference,
            mtcn,
            sender_full_name: senderFullName,
            sender_country: senderCountry,
        };

        try {
            setLoading(true);

            const result = await submitManualPaymentProof(payload);

            if (!result.success) {
                throw new Error(result.message || "Unable to submit payment proof.");
            }

            onProofSubmitted?.(result.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Something went wrong while submitting your proof."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-gray-900">
                {isWesternUnion ? "Western Union Instructions" : "Bank Transfer Instructions"}
            </h2>

            <div className="mt-4 space-y-2 rounded-lg bg-gray-50 p-4 text-sm">
                {isWesternUnion ? (
                    <>
                        <p>
                            <strong>Beneficiary:</strong>{" "}
                            {instructions?.beneficiary_name || "Not provided"}
                        </p>
                        <p>
                            <strong>Country:</strong>{" "}
                            {instructions?.country || "Nepal"}
                        </p>
                        <p>
                            <strong>City:</strong>{" "}
                            {instructions?.city || "Kathmandu"}
                        </p>
                        <p>
                            <strong>Amount to send:</strong>{" "}
                            {instructions?.amount_to_send}
                        </p>
                    </>
                ) : (
                    <>
                        <p>
                            <strong>Bank:</strong>{" "}
                            {instructions?.bank_name || "Not provided"}
                        </p>
                        <p>
                            <strong>Account name:</strong>{" "}
                            {instructions?.account_name || "Not provided"}
                        </p>
                        <p>
                            <strong>Account number:</strong>{" "}
                            {instructions?.account_number || "Not provided"}
                        </p>
                        <p>
                            <strong>SWIFT code:</strong>{" "}
                            {instructions?.swift_code || "Not provided"}
                        </p>
                        <p>
                            <strong>Branch:</strong>{" "}
                            {instructions?.branch || "Not provided"}
                        </p>
                        <p>
                            <strong>Amount to wire:</strong>{" "}
                            {instructions?.amount_to_wire}
                        </p>
                    </>
                )}

                <p>
                    <strong>Payment reference:</strong>{" "}
                    {payment.payment_reference}
                </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <h3 className="font-semibold text-gray-900">
                    Submit Payment Proof
                </h3>

                {isWesternUnion ? (
                    <>
                        <div>
                            <label className="mb-1 block text-sm font-medium">
                                MTCN
                            </label>
                            <input
                                type="text"
                                value={mtcn}
                                onChange={(e) => setMtcn(e.target.value)}
                                required
                                className="w-full rounded-lg border border-gray-300 px-3 py-2"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium">
                                Sender Full Name
                            </label>
                            <input
                                type="text"
                                value={senderFullName}
                                onChange={(e) => setSenderFullName(e.target.value)}
                                required
                                className="w-full rounded-lg border border-gray-300 px-3 py-2"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium">
                                Sender Country
                            </label>
                            <input
                                type="text"
                                value={senderCountry}
                                onChange={(e) => setSenderCountry(e.target.value)}
                                required
                                className="w-full rounded-lg border border-gray-300 px-3 py-2"
                            />
                        </div>
                    </>
                ) : (
                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Transfer Reference
                        </label>
                        <input
                            type="text"
                            value={transferReference}
                            onChange={(e) => setTransferReference(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2"
                        />
                    </div>
                )}

                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Upload Receipt / Proof
                    </label>
                    <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf"
                        required
                        onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                        className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                        Accepted formats: JPG, JPEG, PNG, PDF. Maximum size: 5 MB.
                    </p>
                </div>

                {error && (
                    <p role="alert" className="text-sm text-red-600">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                    {loading ? "Submitting proof..." : "Submit Payment Proof"}
                </button>
            </form>
        </section>
    );
}
