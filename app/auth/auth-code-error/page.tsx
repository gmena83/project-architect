import Link from "next/link";

/**
 * Auth Error Page
 * Displayed when Magic Link or Email Confirmation fails
 */

export default function AuthCodeErrorPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4">
      <div className="w-full max-w-md">
        <div className="bg-gray-900 border border-red-800 rounded-lg p-8">
          <h1 className="text-2xl font-bold text-red-400 mb-4">
            Authentication Error
          </h1>
          <p className="text-gray-400 mb-6">
            The authentication link is invalid or has expired. Please request a
            new magic link or try signing in again.
          </p>
          <Link
            href="/login"
            className="block w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white text-center font-medium rounded transition-colors"
          >
            Return to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
