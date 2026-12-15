import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-800 via-emerald-950 to-black text-white flex items-center justify-center px-4">
      <div className="max-w-md w-full rounded-2xl border border-emerald-700/50 bg-slate-900/70 backdrop-blur-md p-8 text-center shadow-xl">
        <p className="text-sm font-semibold text-emerald-400 tracking-widest uppercase">404</p>
        <h1 className="mt-2 text-3xl font-bold">Page Not Found</h1>
        <p className="mt-3 text-sm text-slate-300">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/"
            className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-sm font-semibold text-white transition"
          >
            Go Home
          </Link>
          <Link
            to="/signin"
            className="rounded-lg border border-emerald-500/50 hover:bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-300 transition"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
