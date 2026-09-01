import { useSearchParams } from "react-router-dom";

export default function PaymentCancel() {
    const [searchParams] = useSearchParams();

    const data = searchParams.get("data");

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
            <div className="w-full max-w-lg rounded-xl bg-white p-8 text-center shadow">

                <h1 className="mb-3 text-2xl font-bold text-red-700">
                    Payment Not Completed
                </h1>

                <p className="mb-4 text-slate-600">
                    Your eSewa payment was not completed.
                </p>

                {data && (
                    <p className="text-sm text-slate-500">
                        eSewa returned payment information.
                    </p>
                )}

                <p className="mt-4 text-sm text-slate-500">
                    Your booking has not been confirmed.
                </p>
            </div>
        </div>
    );
}

