// This file contains the API endpoints used in the frontend application. 
// It is organized into different sections based on the type of endpoint (public, booking, payments, admin).


export const ENDPOINTS = {
  PUBLIC: {
    PACKAGES: '/v1/packages',
    PACKAGE_DETAIL: (slug) => `/v1/packages/${slug}`,
    DESTINATIONS: '/v1/destinations',
    DESTINATION_DETAIL: (slug) => `/v1/destinations/${slug}`,
    BLOGS: '/v1/blog',
    BLOG_DETAIL: (slug) => `/v1/blog/${slug}`,
    BLOG_CATEGORIES: '/v1/blog-categories',
    PAGE_DETAIL: (slug) => `/v1/pages/${slug}`,
    ABOUT_PAGE: '/v1/pages/about-us',
  },
  CUSTOM_INQUIRY: {
    CREATE: "/v1/custom-trip-inquiries",
  },
  BOOKING: {
    CREATE: '/v1/bookings',
    CHECKOUT: (id) => `/v1/bookings/${id}/checkout`,
  },
  PAYMENTS: {
    ESEWA_INITIATE: '/v1/payments/esewa/initiate',
    KHALTI_INITIATE: '/v1/payments/khalti/initiate',
    MANUAL_SUBMIT: '/v1/payments/manual/submit',
  },
  ADMIN: {
    LOGIN: '/v1/admin/login',
    LOGOUT: '/v1/admin/logout',
    PAYMENTS: {
      INDEX: '/v1/admin/payments',
      SHOW: (id) => `/v1/admin/payments/${id}`,
      UPDATE_STATUS: (id) => `/v1/admin/payments/${id}/status`,
      APPROVE_MANUAL: (id) => `/v1/admin/payments/${id}/approve`,
      REJECT_MANUAL: (id) => `/v1/admin/payments/${id}/reject`,
    },
  },
};