import { lazy, Suspense, useEffect } from "react";
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { StoreProvider } from "./lib/store";
import Landing from "./pages/Landing";
const Dashboard = lazy(() => import("./pages/Dashboard"));
const GetStarted = lazy(() => import("./pages/GetStarted"));
function ScrollToRoute() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      requestAnimationFrame(() =>
        document.getElementById(hash.slice(1))?.scrollIntoView(),
      );
    } else window.scrollTo({ top: 0, behavior: "instant" });
    document.title = pathname.startsWith("/dashboard")
      ? "Kern — workspace"
      : pathname === "/get-started"
        ? "Set up your Kern workspace"
        : "Kern — subscriber operations";
  }, [pathname, hash]);
  return null;
}
export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <ScrollToRoute />
        <Suspense
          fallback={
            <main className="empty-state min-h-screen">
              <img src="/kern-symbol.svg" alt="Kern" width="48" />
              <p>Opening your workspace…</p>
            </main>
          }
        >
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/get-started" element={<GetStarted />} />
            <Route path="/dashboard" element={<Dashboard />} />
            {["users", "renewals", "retention", "profile", "settings"].map(
              (route) => (
                <Route
                  key={route}
                  path={"/dashboard/" + route}
                  element={<Dashboard />}
                />
              ),
            )}
            <Route
              path="*"
              element={
                <main className="empty-state min-h-screen">
                  <h1>This page isn’t on your radar.</h1>
                  <p>
                    Return to the website or open your subscriber workspace.
                  </p>
                  <Link className="btn btn-primary" to="/">
                    Back to Kern
                  </Link>
                  <Link className="btn" to="/dashboard">
                    Open workspace
                  </Link>
                </main>
              }
            />
          </Routes>
        </Suspense>
      </StoreProvider>
    </BrowserRouter>
  );
}
