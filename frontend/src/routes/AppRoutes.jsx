import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Layouts
import PublicLayout from "../layouts/PublicLayout";
import AdminLayout from "../layouts/AdminLayout";

// Guards & Context
import AdminRoute from "./AdminRoute";
import { AdminAuthProvider } from "../features/admin/context/AdminAuthContext";

// Public Pages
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
import NotFound from "../pages/public/NotFound";
import BookingPage from "../pages/public/booking/BookingPage";
import PaymentPage from "../pages/public/payments/PaymentPage";
import PaymentCancel from "../pages/public/payments/PaymentCancel";
import PaymentRetryPage from "../pages/public/payments/PaymentRetryPage";
import PaymentSuccess from "../pages/public/payments/PaymentSuccess";
import PaymentPending from "../pages/public/payments/PaymentPending";

// Admin Pages
import AdminLogin from "../pages/admin/AdminLogin";
import AdminDashboard from "../pages/admin/AdminDashboard";
import EditorTest from "../features/admin/features/blogs/pages/EditorTest";
import BlogIndexAdmin from "../features/admin/features/blogs/pages/BlogIndex";
import BlogCreate from "../features/admin/features/blogs/pages/BlogCreate";
import BlogEdit from "../features/admin/features/blogs/pages/BlogEdit";
import BlogShowAdmin from "../features/admin/features/blogs/pages/BlogShow";
import DestinationIndexAdmin from "../features/admin/features/destinations/pages/DestinationIndexAdmin";
import DestinationCreate from "../features/admin/features/destinations/pages/DestinationCreate";
import DestinationEdit from "../features/admin/features/destinations/pages/DestinationEdit";
import DestinationShow from "../features/admin/features/destinations/pages/DestinationShow";
import TestimonialIndexAdmin from "../features/admin/features/testimonials/pages/TestimonialIndex";
import TestimonialCreate from "../features/admin/features/testimonials/pages/TestimonialCreate";
import TestimonialEdit from "../features/admin/features/testimonials/pages/TestimonialEdit";
import PackageIndexAdmin from "../features/admin/features/packages/pages/PackageIndexAdmin";
import PackageCreate from "../features/admin/features/packages/pages/PackageCreate";
import PackageShow from "../features/admin/features/packages/pages/PackageShow";
import PackageEdit from "../features/admin/features/packages/pages/PackageEdit";
import MediaLibraryPage from "../features/admin/features/media/pages/MediaLibraryPage";
import OfferIndexAdmin from "../features/admin/features/offers/pages/OfferIndexAdmin";
import OfferCreate from "../features/admin/features/offers/pages/OfferCreate";
import OfferEdit from "../features/admin/features/offers/pages/OfferEdit";
import CustomerIndexAdmin from "../features/admin/features/customers/pages/CustomerIndexAdmin";
import CustomerShow from "../features/admin/features/customers/pages/CustomerShow";
import CustomerEdit from "../features/admin/features/customers/pages/CustomerEdit";
import CategoryIndexAdmin from "../features/admin/features/categories/pages/CategoryIndexAdmin";
import CategoryCreate from "../features/admin/features/categories/pages/CategoryCreate";
import CategoryShow from "../features/admin/features/categories/pages/CategoryShow";
import CategoryEdit from "../features/admin/features/categories/pages/CategoryEdit";
import PagesList from "../features/admin/features/pages/pages/PageList";
import PageEdit from "../features/admin/features/pages/pages/PageEdit";
import ChangePassword from "../pages/admin/ChangePassword";
import SettingsEdit from "../features/admin/features/settings/pages/SettingsEdit";
import CustomTripInquiryIndex from "../features/admin/features/custom-inquiry/pages/CustomTripInquiryIndex";
import CustomTripInquiryDetail from "../features/admin/features/custom-inquiry/pages/CustomTripInquiryDetail";
import ContactInquiryIndex from "../features/admin/features/contact/pages/ContactInquiryIndex";
import ContactInquiryShow from "../features/admin/features/contact/pages/ContactInquiryShow";



function AppRoutes() {
    return (
        <BrowserRouter>
            <AdminAuthProvider>
                <Routes>
                    {/* ================= PUBLIC WEBSITE ROUTES ================= */}
                    <Route element={<PublicLayout />}>
                        <Route path="/" element={<Home />} />
                        <Route path="/about-us" element={<AboutPage />} />
                        <Route path="/contact-us" element={<ContactPage />} />
                        
                        {/* Package Routes */}
                        <Route path="/packages" element={<PackageIndex />} />
                        <Route path="/packages/:slug" element={<PackageDetails />} />
                        
                        {/* Destination Routes */}
                        <Route path="/destinations" element={<DestinationIndex />} />
                        <Route path="/destinations/:slug" element={<DestinationDetails />} />

                        {/* Booking Routes */}
                        <Route path="/booking/:slug" element={<BookingPage />} />

                        {/* Payment Routes */}
                        <Route path="/payment/:bookingReference" element={<PaymentPage />} />
                        <Route path="/payment/failed" element={<PaymentCancel />} />
                        <Route path="/payment/retry/:bookingReference" element={<PaymentRetryPage />}/>
                        <Route path="/payment/success" element={<PaymentSuccess />} />
                        <Route path="/payment/pending" element={<PaymentPending />} />
                        
                        {/* Blog Routes */}
                        <Route path="/blog" element={<BlogIndex />} />
                        <Route path="/blog/:slug" element={<BlogDetails />} />

                        {/* Custom Inquiry Route */}
                        <Route path="/custom-trip-inquiries" element={<CustomInquiryPage />} />

                        {/* Policy Routes */}
                        <Route path="/privacy-policy" element={<PolicyPage slug="privacy-policy" />} />
                        <Route path="/terms-and-conditions" element={<PolicyPage slug="terms-and-conditions" />} />
                        <Route path="/cancellation-policy" element={<PolicyPage slug="cancellation-policy" />} />
                    </Route>

                    {/* ================= ADMIN CMS ROUTES ================= */}
                    <Route path="/admin/login" element={<AdminLogin />} />

                    <Route element={<AdminRoute />}>
                        <Route path="/admin" element={<AdminLayout />}>
                            
                            <Route path="change-password" element={<ChangePassword />} />
                            <Route index element={<Navigate to="dashboard" replace />} />
                            <Route path="dashboard" element={<AdminDashboard />} />
                            {/* Future admin management sub-routes will go here */}

                            <Route path="editor-test" element={<EditorTest />} />
                            <Route path="blog-posts" element={<BlogIndexAdmin />} />
                            <Route path="blog-posts/:id" element={<BlogShowAdmin />} />
                            <Route path="blog-posts/create" element={<BlogCreate />} />
                            <Route path="blog-posts/edit/:id" element={<BlogEdit />} />

                            <Route path="destinations" element={<DestinationIndexAdmin />} />
                            <Route path="destinations/create" element={<DestinationCreate />} />
                            <Route path="destinations/edit/:id" element={<DestinationEdit />} />
                            <Route path="destinations/:id" element={<DestinationShow />} />

                            <Route path="packages" element={<PackageIndexAdmin />} />
                            <Route path="packages/create" element={<PackageCreate />} />
                            <Route path="packages/:id" element={<PackageShow />} />
                            <Route path="packages/edit/:id" element={<PackageEdit />} />

                            <Route path="media" element={<MediaLibraryPage />} />

                            <Route path="offers" element={<OfferIndexAdmin />} />
                            <Route path="offers/create" element={<OfferCreate />} />
                            <Route path="offers/edit/:id" element={<OfferEdit />} />

                            <Route path="categories" element={<CategoryIndexAdmin />} />
                            <Route path="categories/create" element={<CategoryCreate />} />
                            <Route path="categories/:id" element={<CategoryShow />} />
                            <Route path="categories/:id/edit" element={<CategoryEdit />} />

                            <Route path="testimonials" element={<TestimonialIndexAdmin />} />
                            <Route path="testimonials/create" element={<TestimonialCreate />} />
                            <Route path="testimonials/edit/:id" element={<TestimonialEdit />} />

                            <Route path="customers" element={<CustomerIndexAdmin />} />
                            <Route path="customers/:id" element={<CustomerShow />} />
                            <Route path="customers/:id/edit" element={<CustomerEdit />} />

                            <Route path="pages" element={<PagesList />} />
                            <Route path="pages/:id/edit" element={<PageEdit />} />

                            <Route path="settings" element={<SettingsEdit />} />

                            <Route path="custom-trip-inquiries" element={<CustomTripInquiryIndex />} />
                            <Route path="custom-trip-inquiries/:id" element={<CustomTripInquiryDetail />} />
                            
                            <Route path="contact-inquiries" element={<ContactInquiryIndex />} />
                            <Route path="contact-inquiries/:id" element={<ContactInquiryShow />} />
                            
                        </Route>
                    </Route>

                    {/* ================= GLOBAL 404 CATCH-ALL ================= */}
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </AdminAuthProvider>
        </BrowserRouter>
    );
}

export default AppRoutes;