import SignupForm from "@/components/auth/signup-form";

export default function SignupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-wht-clr px-6 py-12">
      <div className="w-full max-w-md">
          <SignupForm />
      </div>
    </main>
  );
}