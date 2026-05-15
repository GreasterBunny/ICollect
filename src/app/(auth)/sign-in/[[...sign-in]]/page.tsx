import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0d0d0f]">
      <div className="flex flex-col items-center gap-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-white">iCollect</h1>
          <p className="text-sm text-zinc-400 mt-1">Your MTG collection, organized.</p>
        </div>
        <SignIn />
      </div>
    </div>
  );
}
