"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function OnboardingPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    companyType: "",
    teamSize: "",
    documentTypes: [],
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  function handleDocumentType(type) {
    setForm((current) => {
      const exists = current.documentTypes.includes(type);

      return {
        ...current,
        documentTypes: exists
          ? current.documentTypes.filter((item) => item !== type)
          : [...current.documentTypes, type],
      };
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Onboarding failed.");
      }

      router.push("/dashboard");
    } catch (error) {
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <p className="text-sm font-medium text-gray-500">FlowDocs AI</p>

          <h1 className="mt-2 text-3xl font-bold">Set up your workspace</h1>

          <p className="mt-2 text-gray-600">
            Tell us a little about how your organization handles documents.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-8 rounded-2xl border bg-white p-8"
        >
          <section>
            <label className="text-sm font-semibold">
              What type of organization are you?
            </label>

            <select
              value={form.companyType}
              onChange={(event) =>
                setForm({
                  ...form,
                  companyType: event.target.value,
                })
              }
              className="mt-3 w-full rounded-lg border px-4 py-3"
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
            <label className="text-sm font-semibold">
              How large is your team?
            </label>

            <div className="mt-3 grid gap-3 sm:grid-cols-4">
              {["1-5", "6-20", "21-100", "100+"].map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      teamSize: size,
                    })
                  }
                  className={`rounded-lg border px-4 py-3 text-sm ${
                    form.teamSize === size
                      ? "border-black bg-black text-white"
                      : "bg-white hover:bg-gray-50"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </section>
          <section>
            <label className="text-sm font-semibold">
              What documents do you process?
            </label>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {["Invoices", "Receipts", "Contracts", "Purchase Orders"].map(
                (type) => {
                  const selected = form.documentTypes.includes(type);

                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => handleDocumentType(type)}
                      className={`rounded-lg border px-4 py-3 text-left ${
                        selected
                          ? "border-black bg-black text-white"
                          : "bg-white hover:bg-gray-50"
                      }`}
                    >
                      {type}
                    </button>
                  );
                },
              )}
            </div>
          </section>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-black px-5 py-3 font-medium text-white hover:bg-gray-800 disabled:opacity-50"
          >
            {isSubmitting ? "Saving..." : "Complete setup"}
          </button>
          Complete setup
        </form>
      </div>
    </main>
  );
}
