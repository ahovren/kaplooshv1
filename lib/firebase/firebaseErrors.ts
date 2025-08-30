// lib/firebaseErrors.ts
export function prettyFirebaseError(code?: string): string {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Invalid email or password."
    case "auth/too-many-requests":
      return "Too many attempts. Please try again later."
    case "auth/popup-closed-by-user":
      return "Sign-in popup was closed before completing."
    case "auth/popup-blocked":
      return "Your browser blocked the sign-in popup."
    case "auth/network-request-failed":
      return "Network error. Check your connection."
    default:
      return "Sign-in failed. Please try again."
  }
}
