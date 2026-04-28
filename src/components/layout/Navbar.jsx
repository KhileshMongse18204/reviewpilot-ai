import React from "react";
import { Github, LogOut, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { loginWithGithub, logoutUser } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

function Navbar() {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuthStore();

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error("Logout error:", error.message);
    } finally {
      logout();
      navigate("/", { replace: true });
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-400/20">
            <ShieldCheck size={22} />
          </div>

          <div>
            <div className="text-base font-bold text-white">ReviewPilot AI</div>
            <div className="text-xs text-slate-400">AI PR Review Assistant</div>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          {isAuthenticated && user ? (
            <>
              <div className="hidden items-center gap-3 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 md:flex">
                {user.avatarUrl && (
                  <img
                    src={user.avatarUrl}
                    alt={user.username}
                    className="h-7 w-7 rounded-full"
                  />
                )}
                <span className="text-sm font-medium text-slate-200">
                  {user.username}
                </span>
              </div>

              <Button
                onClick={handleLogout}
                size="sm"
                variant="secondary"
                className="rounded-full"
              >
                <LogOut size={16} />
                Logout
              </Button>
            </>
          ) : (
            <Button onClick={loginWithGithub} size="sm" className="rounded-full">
              <Github size={16} />
              Sign in
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;