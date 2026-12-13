
"use client";

import { useState, useActionState, useEffect } from "react";
import { personalSchema, academicSchema } from "@/lib/validation";
import { submitRegistration } from "./actions";

const initialState = {
  success: false,
  message: "",
};

export default function Home() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [course, setCourse] = useState("");
  const [errors, setErrors] = useState("");

  const [fieldErrors, setFieldErrors] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [serverState, formAction, isPending] = useActionState(
    submitRegistration,
    initialState
  );

  // Read step from URL and support browser navigation.
  useEffect(() => {
    const readStepFromURL = () => {
      const params = new URLSearchParams(window.location.search);
      const urlStep = Number(params.get("step"));

      setStep(
        Number.isInteger(urlStep) && urlStep >= 1 && urlStep <= 3
          ? urlStep
          : 1
      );
    };

    readStepFromURL();

    window.addEventListener("popstate", readStepFromURL);

    return () => {
      window.removeEventListener("popstate", readStepFromURL);
    };
  }, []);

  // Update URL when changing steps.
  const goToStep = (newStep: number) => {
    setStep(newStep);
    setErrors("");

    const url = new URL(window.location.href);
    url.searchParams.set("step", String(newStep));

    window.history.pushState({}, "", url);
  };

  // Real-time name validation.
  const handleNameChange = (value: string) => {
    setName(value);

    const result = personalSchema.shape.name.safeParse(value);

    setFieldErrors((prev) => ({
      ...prev,
      name: result.success ? "" : result.error.issues[0].message,
    }));
  };

  // Real-time email validation.
  const handleEmailChange = (value: string) => {
    setEmail(value);

    const result = personalSchema.shape.email.safeParse(value);

    setFieldErrors((prev) => ({
      ...prev,
      email: result.success ? "" : result.error.issues[0].message,
    }));
  };

  // Real-time phone validation.
  const handlePhoneChange = (value: string) => {
    setPhone(value);

    const result = personalSchema.shape.phone.safeParse(value);

    setFieldErrors((prev) => ({
      ...prev,
      phone: result.success ? "" : result.error.issues[0].message,
    }));
  };

  // Validate all personal information.
  const nextStep = () => {
    setErrors("");

    if (step === 1) {
      const result = personalSchema.safeParse({
        name,
        email,
        phone,
      });

      if (!result.success) {
        const newErrors = {
          name: "",
          email: "",
          phone: "",
        };

        result.error.issues.forEach((issue) => {
          const field = issue.path[0] as keyof typeof newErrors;

          if (field in newErrors) {
            newErrors[field] = issue.message;
          }
        });

        setFieldErrors(newErrors);
        return;
      }

      setFieldErrors({
        name: "",
        email: "",
        phone: "",
      });
    }

    if (step === 2) {
      const result = academicSchema.safeParse({ course });

      if (!result.success) {
        setErrors(result.error.issues[0].message);
        return;
      }
    }

    goToStep(step + 1);
  };

  const previousStep = () => {
    goToStep(step - 1);
  };

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12 text-slate-900">
      <div className="mx-auto max-w-3xl">

        <header className="mb-12 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-indigo-600">
            FormFlow.
          </h1>

          <span className="rounded-full bg-indigo-50 px-4 py-2 text-sm text-indigo-600">
            Student Registration
          </span>
        </header>

        <section className="mb-8 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-indigo-600">
            Welcome to FormFlow
          </p>

          <h2 className="text-3xl font-bold sm:text-4xl">
            Let's get you started!
          </h2>

          <p className="mt-3 text-slate-500">
            Complete your registration in a few simple steps.
          </p>
        </section>

        <section
          aria-label="Student registration form"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg sm:p-10"
        >

          {/* Progress bar */}
          <div className="mb-10">
            <div className="mb-3 flex justify-between text-sm">
              <span className="font-semibold">
                Step {step} of 3
              </span>

              <span className="text-slate-500">
                {Math.round((step / 3) * 100)}% completed
              </span>
            </div>

            <div
              className="h-2 overflow-hidden rounded-full bg-slate-100"
              role="progressbar"
              aria-valuenow={step}
              aria-valuemin={1}
              aria-valuemax={3}
              aria-label="Registration progress"
            >
              <div
                className="h-full rounded-full bg-indigo-600 transition-all"
                style={{ width: `${(step / 3) * 100}%` }}
              />
            </div>
          </div>

          {/* Step 1 */}
          {step === 1 && (
            <div>
              <h3 className="mb-2 text-xl font-bold">
                Personal Information
              </h3>

              <p className="mb-6 text-sm text-slate-500">
                Tell us a little about yourself.
              </p>

              <div className="space-y-5">

                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-medium"
                  >
                    Full Name
                  </label>

                  <input
                    id="name"
                    name="name"
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    autoComplete="name"
                    required
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={fieldErrors.name ? "name-error" : undefined}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                    placeholder="Enter your full name"
                  />

                  {fieldErrors.name && (
                    <p
                      id="name-error"
                      role="alert"
                      className="mt-2 text-sm text-red-600"
                    >
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium"
                  >
                    Email Address
                  </label>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(e) => handleEmailChange(e.target.value)}
                    autoComplete="email"
                    required
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? "email-error" : undefined}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                    placeholder="example@gmail.com"
                  />

                  {fieldErrors.email && (
                    <p
                      id="email-error"
                      role="alert"
                      className="mt-2 text-sm text-red-600"
                    >
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-sm font-medium"
                  >
                    Phone Number
                  </label>

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    autoComplete="tel"
                    required
                    aria-invalid={Boolean(fieldErrors.phone)}
                    aria-describedby={fieldErrors.phone ? "phone-error" : undefined}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                    placeholder="10 digit phone number"
                  />

                  {fieldErrors.phone && (
                    <p
                      id="phone-error"
                      role="alert"
                      className="mt-2 text-sm text-red-600"
                    >
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <div>
              <h3 className="mb-2 text-xl font-bold">
                Academic Details
              </h3>

              <p className="mb-6 text-sm text-slate-500">
                Tell us about your education.
              </p>

              <label
                htmlFor="course"
                className="mb-2 block text-sm font-medium"
              >
                Select Your Course
              </label>

              <select
                id="course"
                name="course"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                required
                aria-invalid={Boolean(errors)}
                aria-describedby={errors ? "course-error" : undefined}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
              >
                <option value="">Choose your course</option>
                <option value="B.E. ECE">B.E. ECE</option>
                <option value="B.E. CSE">B.E. CSE</option>
                <option value="B.Tech IT">B.Tech IT</option>
                <option value="Other">Other</option>
              </select>
            </div>
          )}

          {/* Step 3 */}
          {step === 3 && (
            <div>
              <h3 className="mb-2 text-xl font-bold">
                Review Your Details
              </h3>

              <p className="mb-6 text-sm text-slate-500">
                Check your information before submitting.
              </p>

              <div className="space-y-4 rounded-xl bg-slate-50 p-5">
                <p><strong>Name:</strong> {name}</p>
                <p><strong>Email:</strong> {email}</p>
                <p><strong>Phone:</strong> {phone}</p>
                <p><strong>Course:</strong> {course}</p>
              </div>

              {serverState.message && (
                <p
                  role="status"
                  aria-live="polite"
                  className={`mt-5 rounded-lg p-4 text-sm ${
                    serverState.success
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-600"
                  }`}
                >
                  {serverState.message}
                </p>
              )}
            </div>
          )}

          {/* General error message */}
          {errors && (
            <p
              id="course-error"
              role="alert"
              className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600"
            >
              {errors}
            </p>
          )}

          {/* Navigation buttons */}
          <div className="mt-10 flex justify-between gap-4">

            {step > 1 ? (
              <button
                type="button"
                onClick={previousStep}
                className="rounded-lg border border-slate-300 px-6 py-3 font-medium hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                Back
              </button>
            ) : (
              <span />
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={nextStep}
                className="rounded-lg bg-indigo-600 px-8 py-3 font-semibold text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                Continue →
              </button>
            ) : (
              <form action={formAction}>
                <input type="hidden" name="name" value={name} />
                <input type="hidden" name="email" value={email} />
                <input type="hidden" name="phone" value={phone} />
                <input type="hidden" name="course" value={course} />

                <button
                  type="submit"
                  disabled={isPending || serverState.success}
                  className="rounded-lg bg-indigo-600 px-8 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  {isPending ? "Submitting..." : "Submit Registration"}
                </button>
              </form>
            )}
          </div>
        </section>

        <p className="mt-8 text-center text-sm text-slate-500">
          Powered by FormFlow. | Client vs Server Form Validation
        </p>

      </div>
    </main>
  );
}
