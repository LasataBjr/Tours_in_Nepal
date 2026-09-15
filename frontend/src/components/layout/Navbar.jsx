import { Link } from "react-router-dom";

function Navbar() {
    return (
        <nav className="border-b border-slate-200 bg-white">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

                {/* Logo / Website Name */}
                <Link
                    to="/"
                    className="text-xl font-bold text-slate-900"
                >
                    Tours in Nepal
                </Link>

                {/* Navigation Links */}
                <div className="flex items-center gap-6">
                    <Link
                        to="/"
                        className="text-slate-700 hover:text-slate-900"
                    >
                        Home
                    </Link>

                    <Link
                        to="/packages"
                        className="text-slate-700 hover:text-slate-900"
                    >
                        Packages
                    </Link>
                </div>

            </div>
        </nav>
    );
}

export default Navbar;