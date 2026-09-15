import { BrowserRouter, Routes, Route } from "react-router-dom";

import PublicLayout from "../layouts/PublicLayout";
import Home from "../pages/public/Home";
import Packages from "../pages/public/packages/packageIndex";

function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>

                <Route element={<PublicLayout />}>

                    <Route path="/" element={<Home />} />

                    <Route path="/packages" element={<Packages />}
                    />

                </Route>

            </Routes>
        </BrowserRouter>
    );
}

export default AppRoutes;