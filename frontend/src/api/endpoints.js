// This file contains the API endpoints used in the frontend application; acts as a single source of truth 
// (a bridge) between your frontend code and your Laravel backend routes.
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

    DASHBOARD: "/v1/admin/dashboard",

    PROFILE: {
      SHOW: '/v1/admin/profile',
      CHANGE_PASSWORD: '/v1/admin/profile/change-password',
    },

    SETTINGS: '/v1/admin/settings',

    // Admin CMS Pages Management
    PAGES: {
      INDEX: '/v1/admin/pages',
      SHOW: (id) => `/v1/admin/pages/${id}`,
      UPDATE: (id) => `/v1/admin/pages/${id}`,
    },
    
    DESTINATIONS: {
      INDEX: "/v1/admin/destinations",
      SHOW: (id) => `/v1/admin/destinations/${id}`,
      STORE: "/v1/admin/destinations",
      UPDATE: (id) => `/v1/admin/destinations/${id}`,
      DELETE: (id) => `/v1/admin/destinations/${id}`,
    },

    CATEGORIES: {
      INDEX: "/v1/admin/categories",
      SHOW: (id) => `/v1/admin/categories/${id}`,
      STORE: "/v1/admin/categories",
      UPDATE: (id) => `/v1/admin/categories/${id}`,
      DELETE: (id) => `/v1/admin/categories/${id}`,
    },

    CUSTOM_FIELDS: {
      INDEX: "/v1/admin/custom-fields",
      SHOW: (id) => `/v1/admin/custom-fields/${id}`,
      STORE: "/v1/admin/custom-fields",
      UPDATE: (id) => `/v1/admin/custom-fields/${id}`,
      SYNC_VALUES: "/v1/admin/custom-fields/sync-values",
      DELETE: (id) => `/v1/admin/custom-fields/${id}`,
    },

    OFFERS: {
      INDEX: "/v1/admin/offers",
      SHOW: (id) => `/v1/admin/offers/${id}`,
      STORE: "/v1/admin/offers",
      UPDATE: (id) => `/v1/admin/offers/${id}`,
      DELETE: (id) => `/v1/admin/offers/${id}`,
    },

    ADMIN_PACKAGES: "/v1/admin/packages",

    PRICINGS: {
      INDEX: (packageId) => `/v1/admin/packages/${packageId}/pricings`,
      STORE: (packageId) => `/v1/admin/packages/${packageId}/pricings`,
      SHOW: (pricingId) => `/v1/admin/pricings/${pricingId}`,
      UPDATE: (pricingId) => `/v1/admin/pricings/${pricingId}`,
      DELETE: (pricingId) => `/v1/admin/pricings/${pricingId}`,
    },

    DEPARTURES: {
      INDEX: (packageId) => `/v1/admin/packages/${packageId}/departures`,
      STORE: (packageId) => `/v1/admin/packages/${packageId}/departures`, 
      SHOW: (departureId) => `/v1/admin/departures/${departureId}`,
      UPDATE: (departureId) => `/v1/admin/departures/${departureId}`,
      DELETE: (departureId) => `/v1/admin/departures/${departureId}`,
    },

    ITINERARIES: {
      INDEX: (packageId) => `/v1/admin/packages/${packageId}/itineraries`,
      STORE: (packageId) => `/v1/admin/packages/${packageId}/itineraries`,
      SHOW: (itineraryId) => `/v1/admin/itineraries/${itineraryId}`,
      UPDATE: (itineraryId) => `/v1/admin/itineraries/${itineraryId}`,
      DELETE: (itineraryId) => `/v1/admin/itineraries/${itineraryId}`,
    },  

    PACKAGE_OFFERS: {
      INDEX: (packageId) => `/v1/admin/packages/${packageId}/offers`,
      SYNC: (packageId) => `/v1/admin/packages/${packageId}/offers`,
      DELETE: (packageId, offerId) => `/v1/admin/packages/${packageId}/offers/${offerId}`,
    },

    PAYMENTS: {
      INDEX: '/v1/admin/payments',
      SHOW: (id) => `/v1/admin/payments/${id}`,
      UPDATE_STATUS: (id) => `/v1/admin/payments/${id}/status`,
      APPROVE_MANUAL: (id) => `/v1/admin/payments/${id}/approve`,
      REJECT_MANUAL: (id) => `/v1/admin/payments/${id}/reject`,
    },

    CUSTOMERS: {
      INDEX: "/v1/admin/customers",
      SHOW: (id) => `/v1/admin/customers/${id}`,
      UPDATE: (id) => `/v1/admin/customers/${id}`,
    },

    // Admin Blog Posts
    BLOG_POSTS: {
      INDEX: '/v1/admin/blog-posts',
      STORE: '/v1/admin/blog-posts',
      SHOW: (id) => `/v1/admin/blog-posts/${id}`,
      UPDATE: (id) => `/v1/admin/blog-posts/${id}`,
      DELETE: (id) => `/v1/admin/blog-posts/${id}`,
    },

    // Admin Blog Categories
    BLOG_CATEGORIES: {
      INDEX: '/v1/admin/blog-categories',
      STORE: '/v1/admin/blog-categories',
      SHOW: (id) => `/v1/admin/blog-categories/${id}`,
      UPDATE: (id) => `/v1/admin/blog-categories/${id}`,
      DELETE: (id) => `/v1/admin/blog-categories/${id}`,
    },
    
    // Admin Media Management
    ADMIN_MEDIA: "/v1/admin/media",
    ADMIN_MEDIA_DETAIL: (id) => `/v1/admin/media/${id}`,
    ADMIN_MEDIA_ATTACHMENTS: "/v1/admin/media/attachments",
    ADMIN_MEDIA_ATTACHMENT_DETAIL: (id) => `/v1/admin/media/attachments/${id}`,

    TESTIMONIALS: "/v1/admin/testimonials",

    CUSTOM_INQUIRIES: '/v1/admin/custom-trip-inquiries',
    CUSTOM_INQUIRY_DETAIL: (id) => `/v1/admin/custom-trip-inquiries/${id}`,

    CONTACT_INQUIRIES: {
        INDEX: "/v1/admin/contact-inquiries",
        SHOW: (id) => `/v1/admin/contact-inquiries/${id}`,
        UPDATE_STATUS: (id) => `/v1/admin/contact-inquiries/${id}`,
    },
  },
};