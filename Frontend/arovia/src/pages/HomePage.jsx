import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const CATEGORIES = [
  {
    title: "Medicines",
    description:
      "Browse essential medicines and see which pharmacies have stock and pricing.",
    to: "/medicines",
    badge: "Pharmacies",
    accent: "bg-teal-50 text-teal-700",
  },
  {
    title: "Blood Availability",
    description:
      "Find blood groups and components across hospitals and blood banks by area.",
    to: "/blood",
    badge: "Urgent",
    accent: "bg-rose-50 text-rose-700",
  },
  {
    title: "Healthcare Resources",
    description:
      "Check availability of oxygen cylinders, ICU beds, ventilators, and ambulances.",
    to: "/resources",
    badge: "Support",
    accent: "bg-sky-50 text-sky-700",
  },
  {
    title: "Providers",
    description:
      "Explore registered pharmacies, hospitals, clinics, and blood banks near you.",
    to: "/providers",
    badge: "Directory",
    accent: "bg-amber-50 text-amber-700",
  },
];

export default function HomePage() {
  const [providers, setProviders] = useState([]);
  const [bloodList, setBloodList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHighlights = async () => {
    setLoading(true);
    setError("");
    try {
      const [providersRes, bloodRes] = await Promise.all([
        fetch(`${API_URL}/providers?limit=3`),
        fetch(`${API_URL}/blood?limit=4&available_only=true`),
      ]);

      const providersJson = await providersRes.json();
      const bloodJson = await bloodRes.json();

      if (!providersRes.ok) {
        throw new Error(providersJson.message || "Failed to load providers.");
      }
      if (!bloodRes.ok) {
        throw new Error(
          bloodJson.message || "Failed to load blood availability.",
        );
      }

      setProviders(providersJson.data || []);
      setBloodList(bloodJson.data || []);
    } catch (err) {
      setError(
        err.message ||
          "Unable to reach the Arovia backend. Make sure the backend server is running on port 5000.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHighlights();
  }, []);

  return (
    <div>
      {/* Hero section */}
      <section className="border-b border-slate-200 bg-gradient-to-br from-brand-50 via-white to-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-800">
              Real-time Healthcare Resource Discovery
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Find medicines, blood &amp; critical care resources{" "}
              <span className="text-brand-600">when they matter most.</span>
            </h1>
            <p className="mt-4 text-lg text-slate-600">
              Arovia connects patients and families directly with registered
              pharmacies, blood banks, and hospitals so you can check live stock
              before traveling.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/blood" className="btn-primary px-6 py-3">
                Find Blood Availability
              </Link>
              <Link to="/medicines" className="btn-secondary px-6 py-3">
                Browse Medicines
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Category cards */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="text-xl font-bold text-slate-900">
          Explore by Category
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Jump straight to the resource you need.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="card group flex flex-col justify-between transition hover:border-brand-400 hover:shadow-md"
            >
              <div>
                <span
                  className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${item.accent}`}
                >
                  {item.badge}
                </span>
                <h3 className="mt-3 text-lg font-bold text-slate-900 group-hover:text-brand-700">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  {item.description}
                </p>
              </div>
              <span className="mt-5 text-sm font-semibold text-brand-600 group-hover:translate-x-0.5 transition">
                Explore &rarr;
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Live backend highlights */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        {/* Inline error state */}
        {error && (
          <div
            role="alert"
            className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800"
          >
            <p className="font-medium">{error}</p>
            <button
              type="button"
              onClick={loadHighlights}
              className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              Retry
            </button>
          </div>
        )}

        {/* Inline loading state */}
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-14">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" />
            <p className="text-sm font-medium text-slate-600">
              Loading live availability from Arovia...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Available Blood Snapshot */}
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">
                  Available Blood Stock
                </h2>
                <Link
                  to="/blood"
                  className="text-sm font-semibold text-brand-600 hover:text-brand-700"
                >
                  View all &rarr;
                </Link>
              </div>

              {bloodList.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
                  <p className="text-sm font-semibold text-slate-800">
                    No blood stock listed yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Check back soon or register as a provider to add inventory.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {bloodList.map((item) => (
                    <div
                      key={item.id}
                      className="card flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-base font-extrabold text-rose-700">
                          {item.blood_group}
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">
                            {item.organization_name}
                          </h3>
                          <p className="text-xs capitalize text-slate-500">
                            {item.component.replace("_", " ")} &middot;{" "}
                            {item.area}, {item.city}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          {item.units_available} units
                        </span>
                        {item.price_per_unit !== null && (
                          <p className="mt-1 text-xs text-slate-500">
                            &#8377;{item.price_per_unit}/unit
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Featured Providers */}
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">
                  Registered Providers
                </h2>
                <Link
                  to="/providers"
                  className="text-sm font-semibold text-brand-600 hover:text-brand-700"
                >
                  View all &rarr;
                </Link>
              </div>

              {providers.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
                  <p className="text-sm font-semibold text-slate-800">
                    No providers found
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Load your seed data or register a new provider account.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {providers.map((provider) => (
                    <Link
                      key={provider.id}
                      to={`/providers/${provider.id}`}
                      className="card block transition hover:border-brand-400 hover:shadow-md"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-slate-900">
                              {provider.organization_name}
                            </h3>
                            {provider.is_verified ? (
                              <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                                Verified
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1 text-xs capitalize text-slate-500">
                            {provider.provider_type.replace("_", " ")} &middot;{" "}
                            {provider.area}, {provider.city}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {provider.opening_hours || "Hours not specified"}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-semibold text-brand-600">
                          Details &rarr;
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
