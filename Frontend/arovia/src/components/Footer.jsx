import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <div>
          <span className="font-bold text-slate-900">
            Aro<span className="text-brand-600">via</span>
          </span>{' '}
          — Essential healthcare resource discovery platform.
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <Link to="/medicines" className="transition hover:text-brand-700">
            Medicines
          </Link>
          <Link to="/blood" className="transition hover:text-brand-700">
            Blood Bank
          </Link>
          <Link to="/resources" className="transition hover:text-brand-700">
            Resources
          </Link>
          <Link to="/providers" className="transition hover:text-brand-700">
            Providers
          </Link>
        </div>

        <p className="text-xs text-slate-400">
          &copy; {new Date().getFullYear()} Arovia. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
