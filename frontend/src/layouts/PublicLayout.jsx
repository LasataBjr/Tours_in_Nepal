import { Outlet } from "react-router-dom";

function PublicLayout() {
    return (
        <div className="min-h-screen">
            <header>
                <h1>Tours in Nepal</h1>
            </header>

            {/* Outlet renders the matched child route component */}
            <main>
                <Outlet />
            </main>

            <footer>
                <p>© Tours in Nepal 2.0</p>
            </footer>
        </div>
    );
}

export default PublicLayout;