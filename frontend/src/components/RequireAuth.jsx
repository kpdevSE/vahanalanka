import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getUser, refreshMe, subscribe } from "@/lib/session";

export default function RequireAuth({ children }) {
  const [user, setUser] = useState(getUser());
  const [loading, setLoading] = useState(!user);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const unsub = subscribe((u) => {
      setUser(u);
      setLoading(false);
    });
    if (!user) {
      refreshMe().finally(() => setLoading(false));
    }
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/", { replace: true, state: { from: location.pathname } });
    }
  }, [loading, user, navigate, location.pathname]);

  if (loading) return null;
  if (!user) return null;
  return children;
}
