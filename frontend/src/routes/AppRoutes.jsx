import { BrowserRouter, Routes, Route } from "react-router-dom";

import PublicLayout from "../layouts/PublicLayout";
import Home from "../pages/public/Home";
import PackageIndex from "../pages/public/packages/PackageIndex";
import PackageDetails from "../pages/public/packages/PackageDetails";

function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<PublicLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/packages" element={<PackageIndex />} />
                    <Route path="/packages/:slug" element={<PackageDetails />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default AppRoutes;