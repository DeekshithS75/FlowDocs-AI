"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function OnboardingPage() {
  const router = useRouter();

  const [companyType, setCompanyType] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [documentTypes, setDocumentTypes] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  function toggleDocument(type) {
    setDocumentTypes((current) =>
      current.includes(type)
        ? current.filter((item) => item !== type)
        : [...current, type],
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyType, teamSize, documentTypes }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to save workspace details.");
      }

      router.push("/dashboard");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const fieldClass =
    "mt-2 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  const optionClass = (selected) =>
    `rounded-lg border px-4 py-3 text-sm font-medium transition ${
      selected
        ? "border-blue-600 bg-blue-50 text-blue-800"
        : "border-gray-300 bg-white text-gray-800 hover:bg-gray-50"
    }`;

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-10 text-gray-900 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <header className="mb-8">
          <p className="text-sm font-bold uppercase tracking-wider text-blue-700">
            FlowDocs AI
          </p>
          <h1 className="mt-3 text-3xl font-bold text-gray-900">
            Set up your workspace
          </h1>
          <p className="mt-2 text-base text-gray-600">
            Configure your workspace so FlowDocs AI can automate your document
            workflows.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <section>
            <label
              htmlFor="companyType"
              className="block text-sm font-semibold text-gray-900"
            >
              What type of organization are you?
            </label>
            <select
              id="companyType"
              value={companyType}
              onChange={(event) => setCompanyType(event.target.value)}
              className={fieldClass}
              required
            >
              <option value="">Select organization type</option>
              <option value="technology">Technology</option>
              <option value="finance">Finance</option>
              <option value="healthcare">Healthcare</option>
              <option value="education">Education</option>
              <option value="retail">Retail</option>
              <option value="other">Other</option>
            </select>
          </section>

          <section>
            <p className="text-sm font-semibold text-gray-900">
              How large is your team?
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {["1-5", "6-20", "21-100", "100+"].map((size) => (
                <button
                  key={size}
                  type="button"
                  aria-pressed={teamSize === size}
                  onClick={() => setTeamSize(size)}
                  className={optionClass(teamSize === size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </section>

          <section>
            <p className="text-sm font-semibold text-gray-900">
              What documents do you process?
            </p>
            <p className="mt-1 text-sm text-gray-600">Select all that apply.</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {["Invoices", "Receipts", "Contracts", "Purchase Orders"].map(
                (type) => (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={documentTypes.includes(type)}
                    onClick={() => toggleDocument(type)}
                    className={optionClass(documentTypes.includes(type))}
                  >
                    {documentTypes.includes(type) ? "✓ " : ""}
                    {type}
                  </button>
                ),
              )}
            </div>
          </section>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting || !teamSize || documentTypes.length === 0}
            className="w-full rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Saving workspace..." : "Complete setup"}
          </button>

          <p className="text-center text-xs text-gray-500">
            You can update your workspace settings later.
          </p>
        </form>
      </div>
    </main>
  );
}
