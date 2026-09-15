import { Outlet } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

function PublicLayout() {
    return (
        <div className="min-h-screen flex flex-col bg-page-bg text-text-primary">
            <Navbar />

            <main className="flex-1">
                <Outlet />
            </main>
            
            <Footer />
        </div>
    );
}

export default PublicLayout;