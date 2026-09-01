export default function EsewaCheckoutForm({ paymentUrl, formData }) {
    if (!paymentUrl || !formData) {
        return null;
    }

    return (
        <form action={paymentUrl} method="POST" >
            {Object.entries(formData).map(([name, value]) => (
                <input
                    key={name}
                    type="hidden"
                    name={name}
                    value={value ?? ""}
                />
            ))}

            <button 
                type="submit" 
                className="px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition"
            >
                Pay with eSewa
            </button>
        </form>
    );
}