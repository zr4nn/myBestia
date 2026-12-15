import { useEffect, useState } from "react";

const notify = () => window.dispatchEvent(new Event("routechange"));

export const navigate = (to, { replace = false } = {}) => {
  if (window.location.pathname === to) return;
  if (replace) window.history.replaceState({}, "", to);
  else window.history.pushState({}, "", to);
  notify();
};

export const usePath = () => {
  const [path, setPath] = useState(window.location.pathname);
  useEffect(() => {
    const sync = () => setPath(window.location.pathname);
    window.addEventListener("popstate", sync);
    window.addEventListener("routechange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("routechange", sync);
    };
  }, []);
  return path;
};
