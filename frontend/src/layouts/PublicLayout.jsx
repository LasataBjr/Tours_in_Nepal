import { Outlet } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

function PublicLayout() {
    return (
        <div className="min-h-screen">
            <Navbar />

            {/* Outlet renders the matched child route component */}
            <main>
                <Outlet />
            </main>

            <Footer />
        </div>
    );
}

export default PublicLayout;