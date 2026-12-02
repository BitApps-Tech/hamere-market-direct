import { useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Home, SearchX, ArrowLeft, LayoutDashboard, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    document.title = "Page not found · Hamere Market Admin";
  }, []);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-gray-950 via-[#12151f] to-gray-950 px-4 py-12">
      {/* Soft orbs (match login energy, unique composition) */}
      <div
        className="pointer-events-none absolute -left-24 top-0 h-[28rem] w-[28rem] rounded-full bg-primary/20 blur-[100px] dark:bg-[#C89F6A]/15"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-20 bottom-0 h-[24rem] w-[24rem] rounded-full bg-blue-500/10 blur-[90px]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-px w-[120%] -translate-x-1/2 -translate-y-1/2 rotate-12 bg-gradient-to-r from-transparent via-white/[0.04] to-transparent"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000,transparent)]"
        aria-hidden
      />

      <div className="relative z-10 w-full max-w-lg">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-gray-900/60 shadow-2xl shadow-black/40 backdrop-blur-xl dark:border-white/5 dark:bg-[#1f2937]/80">
          {/* header strip */}
          <div className="flex items-center justify-between border-b border-white/5 bg-white/[0.02] px-5 py-3">
            <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-white/50">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500/80 shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
              Admin
            </span>
            <span className="text-[10px] text-white/30">ERR_ROUTE_404</span>
          </div>

          <div className="px-6 pb-8 pt-6 text-center sm:px-10 sm:pt-8">
            <p className="mb-4 inline-flex items-center gap-1.5 text-xs text-white/50">
              <Sparkles className="h-3.5 w-3.5 text-amber-500/80" aria-hidden />
              Not in this workspace
            </p>

            {/* 404: middle "0" = search / missing route */}
            <div
              className="mb-6 flex select-none items-end justify-center gap-0.5 sm:gap-1"
              aria-hidden
            >
              <span className="bg-gradient-to-b from-white to-white/70 bg-clip-text text-7xl font-bold leading-none tracking-tight text-transparent sm:text-8xl" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>
                4
              </span>
              <span className="relative flex h-[0.75em] w-[0.75em] items-center justify-center rounded-full border-2 border-dashed border-white/20 bg-gradient-to-b from-white/8 to-white/[0.02] shadow-inner sm:h-[0.8em] sm:w-[0.8em] sm:border-[3px]">
                <SearchX
                  className="h-[0.25em] w-[0.25em] min-h-[1.75rem] min-w-[1.75rem] text-amber-400/90 sm:min-h-[2.25rem] sm:min-w-[2.25rem]"
                  strokeWidth={1.75}
                />
              </span>
              <span className="bg-gradient-to-b from-white to-white/70 bg-clip-text text-7xl font-bold leading-none tracking-tight text-transparent sm:text-8xl" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>
                4
              </span>
            </div>

            <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
              Page not found
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-white/50">
              The URL you opened doesn’t match any screen in the admin. It may
              have been removed or the link is outdated.
            </p>

            {location.pathname && (
              <p className="mt-5 rounded-lg border border-white/5 bg-black/20 px-3 py-2 font-mono text-[11px] text-amber-200/60 break-all">
                {location.pathname}
              </p>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center sm:gap-3">
              <Button
                type="button"
                size="lg"
                className="h-12 rounded-xl font-semibold shadow-lg shadow-primary/20"
                onClick={() => navigate("/dashboard")}
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="h-12 rounded-xl border-white/15 bg-white/5 text-white hover:bg-white/10"
                onClick={() => {
                  if (window.history.length > 1) navigate(-1);
                  else navigate("/dashboard", { replace: true });
                }}
              >
                <ArrowLeft className="h-4 w-4" />
                Go back
              </Button>
            </div>

            <p className="mt-6 text-center">
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center gap-1.5 text-sm text-white/40 transition-colors hover:text-amber-400/80"
              >
                <Home className="h-3.5 w-3.5" />
                Hamere Market admin
              </Link>
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-[11px] text-white/25">
          Need help? Check the sidebar or return to a known section.
        </p>
      </div>
    </div>
  );
};

export default NotFound;
