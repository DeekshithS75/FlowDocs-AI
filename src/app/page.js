import { SignInButton, SignUpButton, Show, UserButton } from "@clerk/nextjs";

export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-5xl font-bold">FlowDocs AI</h1>

        <p className="mt-4 text-gray-600">
          AI-powered document automation and workflows.
        </p>

        <div className="mt-8 flex items-center justify-center gap-4">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button className="rounded-lg border bg-white px-5 py-3 font-medium">
                Sign In
              </button>
            </SignInButton>

            <SignUpButton mode="modal">
              <button className="rounded-lg bg-black px-5 py-3 font-medium text-white">
                Get Started
              </button>
            </SignUpButton>
          </Show>

          <Show when="signed-in">
            <UserButton />
          </Show>
        </div>
      </div>
    </main>
  );
}
