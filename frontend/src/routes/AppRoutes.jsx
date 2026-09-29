import { BrowserRouter, Routes, Route } from "react-router-dom";

import PublicLayout from "../layouts/PublicLayout";
import Home from "../pages/public/Home";
import AboutPage from "../pages/public/AboutPage";
import PackageIndex from "../pages/public/packages/PackageIndex";
import PackageDetails from "../pages/public/packages/PackageDetails";
import DestinationIndex from "../pages/public/destinations/DestinationIndex";
import DestinationDetails from "../pages/public/destinations/DestinationDetails";
import BlogIndex from "../pages/public/blogs/BlogIndex";
import BlogDetails from "../pages/public/blogs/BlogDetails";
import ContactPage from "../pages/public/ContactPage";
import CustomInquiryPage from "../pages/public/CustomTripInquiryPage";
import PolicyPage from "../pages/public/PolicyPage";
import NotFound from "../pages/public/NotFound"

function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<PublicLayout />}>
                    <Route path="/" element={<Home />} />

                    {/* About Us Route */}
                    <Route path="/about-us" element={<AboutPage />} />

                    <Route path="/contact-us" element={<ContactPage />} />
                    {/*Package Routes */}
                    <Route path="/packages" element={<PackageIndex />} />
                    <Route path="/packages/:slug" element={<PackageDetails />} />
                    {/* Destination Routes */}
                    <Route path="/destinations" element={<DestinationIndex />} />
                    <Route path="/destinations/:slug" element={<DestinationDetails />} />
                    {/* Blog Routes */}
                    <Route path="/blog" element={<BlogIndex />} />
                    <Route path="/blog/:slug" element={<BlogDetails />} />

                    {/* Custom Inquiry Route */}
                    <Route path="/custom-trip-inquiries" element={<CustomInquiryPage />} />

                    {/* Policy Routes */}
                    <Route path="/privacy-policy" element={<PolicyPage slug="privacy-policy" />} />
                    <Route path="/terms-and-conditions" element={<PolicyPage slug="terms-and-conditions" />} />
                    <Route path="/cancellation-policy" element={<PolicyPage slug="cancellation-policy" />} />

                    <Route path="/notfound" element={<NotFound/>} />
                    

                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default AppRoutes;