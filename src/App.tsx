import { useEffect, useLayoutEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Home } from "./pages/Home";
import { CaseStudy } from "./pages/CaseStudy";
import { Echo } from "./pages/Echo";
import { Analyst } from "./pages/Analyst";
import { Handcrafted } from "./pages/Handcrafted";
import { ZoomView } from "./components/ZoomView";
import { ThemeProvider, useTapRing } from "./components/Chrome";
import { MobileHold, usePhone } from "./components/MobileHold";

type GoatCounter = { count: (vars?: { path?: string }) => void };

// Count each page view in this single-page app (GoatCounter only counts the first load on its own), on the real site only.
const COUNTED_HOST = "www.ranaebrahim.net"; // only the real site counts (not localhost, Vercel previews or GitHub Pages)

function countView(path: string) {
  if (window.location.hostname !== COUNTED_HOST) return;
  try {
    if (localStorage.getItem("skipgc") === "t") return; // this browser opted out via #toggle-goatcounter
  } catch {
    /* storage blocked: count as usual */
  }
  let tries = 0;
  const send = () => {
    const gc = (window as Window & { goatcounter?: GoatCounter }).goatcounter;
    if (gc?.count) gc.count({ path });
    else if (tries++ < 20) window.setTimeout(send, 250);
  };
  send();
}

export function App() {
  const { pathname, search, hash } = useLocation();

  useTapRing();
  const phone = usePhone(); // phones get a holding page until the mobile version is ready

  useLayoutEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) target.scrollIntoView({ block: "start" });
    else window.scrollTo(0, 0);
  }, [pathname, hash]);


  useEffect(() => {
    countView(pathname);
  }, [pathname, search]);

  return (
    <ThemeProvider>
      <ZoomView />
      {phone ? (
        <MobileHold />
      ) : (
        <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/chat" element={<Navigate to="/" replace />} /> {/* chatbot parked for now (pages/Chat.tsx) */}
        <Route path="/projects" element={<Navigate to={{ pathname: "/", hash: "work" }} replace />} />
        <Route path="/handcrafted" element={<Handcrafted />} />
        <Route path="/work/pulse" element={<CaseStudy />} />
        <Route path="/work/echo" element={<Echo />} />
        <Route path="/work/analyst" element={<Analyst />} />
        </Routes>
      )}
    </ThemeProvider>
  );
}
