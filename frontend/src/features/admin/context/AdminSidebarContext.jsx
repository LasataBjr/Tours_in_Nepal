import { createContext, useContext, useState } from "react";

const AdminSidebarContext = createContext(null);

export function AdminSidebarProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);

  const toggle = () => setIsOpen((prev) => !prev);
  const close = () => setIsOpen(false);

  return (
    <AdminSidebarContext.Provider value={{ isOpen, toggle, close }}>
      {children}
    </AdminSidebarContext.Provider>
  );
}

export function useAdminSidebar() {
  const ctx = useContext(AdminSidebarContext);
  if (!ctx) {
    throw new Error("useAdminSidebar must be used within an AdminSidebarProvider");
  }
  return ctx;
}