import { createContext, useContext, useState, useEffect } from "react";

const PageTitleContext = createContext(null);

export function PageTitleProvider({ children }) {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");

  return (
    <PageTitleContext.Provider value={{ title, subtitle, setTitle, setSubtitle }}>
      {children}
    </PageTitleContext.Provider>
  );
}

function usePageTitleContext() {
  const ctx = useContext(PageTitleContext);
  if (!ctx) {
    throw new Error("usePageTitle must be used within a PageTitleProvider");
  }
  return ctx;
}

/**
 * Usage in a page component:
 *   usePageTitle('Packages', 'Manage all tour packages');
 */
export function usePageTitle(title, subtitle = "") {
  const { setTitle, setSubtitle } = usePageTitleContext();

  useEffect(() => {
    setTitle(title);
    setSubtitle(subtitle);
    // Reset on unmount so navigating away doesn't leave a stale title
    // showing while the next page's effect hasn't run yet.
    return () => {
      setTitle("");
      setSubtitle("");
    };
  }, [title, subtitle, setTitle, setSubtitle]);
}

// Consumed by AdminHeader to render the current title.
export function usePageTitleValue() {
  const { title, subtitle } = usePageTitleContext();
  return { title, subtitle };
}