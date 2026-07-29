import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  signInWithPopup,
  GoogleAuthProvider,
  GithubAuthProvider,
  Auth,
  UserCredential,
  User,
  onAuthStateChanged,
} from "firebase/auth";
import { getAuthInstance } from "./firebase";

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  provider?: string;
}

export class AuthService {
  private auth: Auth;

  constructor() {
    this.auth = getAuthInstance();
  }

  // Email/Password Sign Up
  async signUpWithEmail(email: string, password: string): Promise<AuthUser> {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        this.auth,
        email,
        password
      );
      return this.mapFirebaseUserToAuthUser(userCredential.user, "email");
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Email/Password Sign In
  async signInWithEmail(email: string, password: string): Promise<AuthUser> {
    try {
      const userCredential = await signInWithEmailAndPassword(
        this.auth,
        email,
        password
      );
      return this.mapFirebaseUserToAuthUser(userCredential.user, "email");
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Google Sign In
  async signInWithGoogle(): Promise<AuthUser> {
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(this.auth, provider);
      return this.mapFirebaseUserToAuthUser(userCredential.user, "google");
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // GitHub Sign In
  async signInWithGithub(): Promise<AuthUser> {
    try {
      const provider = new GithubAuthProvider();
      provider.addScope("user:email");
      const userCredential = await signInWithPopup(this.auth, provider);
      return this.mapFirebaseUserToAuthUser(userCredential.user, "github");
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Sign Out
  async signOut(): Promise<void> {
    try {
      await signOut(this.auth);
    } catch (error) {
      throw this.handleAuthError(error);
    }
  }

  // Get Current User
  getCurrentUser(): User | null {
    return this.auth.currentUser;
  }

  // Listen to Auth State Changes
  onAuthStateChange(callback: (user: AuthUser | null) => void): () => void {
    return onAuthStateChanged(this.auth, (user) => {
      if (user) {
        callback(this.mapFirebaseUserToAuthUser(user));
      } else {
        callback(null);
      }
    });
  }

  // Helper: Map Firebase User to AuthUser
  private mapFirebaseUserToAuthUser(
    user: User,
    provider?: string
  ): AuthUser {
    return {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      provider: provider || this.getProviderFromUser(user),
    };
  }

  // Helper: Get provider from user metadata
  private getProviderFromUser(user: User): string {
    if (user.providerData.length > 0) {
      return user.providerData[0].providerId.split(".")[0];
    }
    return "unknown";
  }

  // Helper: Handle Auth Errors
  private handleAuthError(error: unknown): Error {
    const authError = error as { code?: string; message?: string };
    const errorMessages: { [key: string]: string } = {
      "auth/invalid-email": "Invalid email address",
      "auth/user-disabled": "User account is disabled",
      "auth/user-not-found": "User not found",
      "auth/wrong-password": "Incorrect password",
      "auth/email-already-in-use": "Email already in use",
      "auth/weak-password": "Password must be at least 6 characters",
      "auth/operation-not-allowed": "Operation not allowed",
      "auth/popup-closed-by-user": "Sign-in popup was closed",
      "auth/popup-blocked": "Sign-in popup was blocked",
    };

    const message =
      errorMessages[authError.code || ""] ||
      authError.message ||
      "Authentication error";

    return new Error(message);
  }
}

// Create singleton instance
let authServiceInstance: AuthService | null = null;

export function getAuthService(): AuthService {
  if (!authServiceInstance) {
    authServiceInstance = new AuthService();
  }
  return authServiceInstance;
}
