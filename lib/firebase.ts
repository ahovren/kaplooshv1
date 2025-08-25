// Firebase configuration and service interfaces

export interface FirebaseConfig {
  apiKey: string
  authDomain: string
  projectId: string
  storageBucket: string
  messagingSenderId: string
  appId: string
}

// Mock Firebase config - replace with actual values
export const firebaseConfig: FirebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "mock-api-key",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "kaploosh.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "kaploosh",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "kaploosh.appspot.com",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "123456789",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:123456789:web:abcdef",
}

// Firebase service interfaces
export interface AuthService {
  signIn(email: string, password: string): Promise<any>
  signUp(email: string, password: string, displayName: string): Promise<any>
  signOut(): Promise<void>
  resetPassword(email: string): Promise<void>
  getCurrentUser(): Promise<any>
  onAuthStateChanged(callback: (user: any) => void): () => void
}

export interface FirestoreService {
  // Collections
  collection(path: string): any
  doc(path: string): any

  // CRUD operations
  create(collection: string, data: any): Promise<string>
  read(collection: string, id: string): Promise<any>
  update(collection: string, id: string, data: any): Promise<void>
  delete(collection: string, id: string): Promise<void>

  // Queries
  query(collection: string, filters: any[]): Promise<any[]>
  paginate(collection: string, filters: any[], limit: number, startAfter?: any): Promise<any[]>

  // Real-time listeners
  onSnapshot(collection: string, id: string, callback: (data: any) => void): () => void
  onCollectionSnapshot(collection: string, filters: any[], callback: (data: any[]) => void): () => void
}

export interface StorageService {
  upload(path: string, file: File): Promise<string>
  download(path: string): Promise<string>
  delete(path: string): Promise<void>
  getDownloadURL(path: string): Promise<string>
}

// Mock implementations for development
export class MockAuthService implements AuthService {
  async signIn(email: string, password: string) {
    console.log("Mock signIn:", { email, password })
    return { uid: "mock-user-id", email, displayName: "Mock User" }
  }

  async signUp(email: string, password: string, displayName: string) {
    console.log("Mock signUp:", { email, password, displayName })
    return { uid: "mock-user-id", email, displayName }
  }

  async signOut() {
    console.log("Mock signOut")
  }

  async resetPassword(email: string) {
    console.log("Mock resetPassword:", { email })
  }

  async getCurrentUser() {
    return null // No user signed in by default
  }

  onAuthStateChanged(callback: (user: any) => void) {
    // Mock auth state change
    setTimeout(() => callback(null), 100)
    return () => {} // Cleanup function
  }
}

export class MockFirestoreService implements FirestoreService {
  private data: Record<string, Record<string, any>> = {}

  collection(path: string) {
    return { path }
  }

  doc(path: string) {
    return { path }
  }

  async create(collection: string, data: any): Promise<string> {
    const id = `mock-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    if (!this.data[collection]) this.data[collection] = {}
    this.data[collection][id] = { ...data, id, createdAt: new Date(), updatedAt: new Date() }
    console.log(`Mock create in ${collection}:`, { id, data })
    return id
  }

  async read(collection: string, id: string): Promise<any> {
    const item = this.data[collection]?.[id]
    console.log(`Mock read from ${collection}/${id}:`, item)
    return item || null
  }

  async update(collection: string, id: string, data: any): Promise<void> {
    if (this.data[collection]?.[id]) {
      this.data[collection][id] = { ...this.data[collection][id], ...data, updatedAt: new Date() }
      console.log(`Mock update in ${collection}/${id}:`, data)
    }
  }

  async delete(collection: string, id: string): Promise<void> {
    if (this.data[collection]?.[id]) {
      delete this.data[collection][id]
      console.log(`Mock delete from ${collection}/${id}`)
    }
  }

  async query(collection: string, filters: any[]): Promise<any[]> {
    const items = Object.values(this.data[collection] || {})
    console.log(`Mock query from ${collection}:`, { filters, results: items.length })
    return items
  }

  async paginate(collection: string, filters: any[], limit: number, startAfter?: any): Promise<any[]> {
    const items = Object.values(this.data[collection] || {}).slice(0, limit)
    console.log(`Mock paginate from ${collection}:`, { filters, limit, results: items.length })
    return items
  }

  onSnapshot(collection: string, id: string, callback: (data: any) => void) {
    const item = this.data[collection]?.[id]
    setTimeout(() => callback(item), 100)
    return () => {} // Cleanup function
  }

  onCollectionSnapshot(collection: string, filters: any[], callback: (data: any[]) => void) {
    const items = Object.values(this.data[collection] || {})
    setTimeout(() => callback(items), 100)
    return () => {} // Cleanup function
  }
}

export class MockStorageService implements StorageService {
  async upload(path: string, file: File): Promise<string> {
    console.log("Mock upload:", { path, fileName: file.name, size: file.size })
    return `mock-url-${Date.now()}`
  }

  async download(path: string): Promise<string> {
    console.log("Mock download:", { path })
    return `mock-download-url-${path}`
  }

  async delete(path: string): Promise<void> {
    console.log("Mock delete:", { path })
  }

  async getDownloadURL(path: string): Promise<string> {
    console.log("Mock getDownloadURL:", { path })
    return `https://mock-storage.com/${path}`
  }
}

// Service instances
export const authService: AuthService = new MockAuthService()
export const firestoreService: FirestoreService = new MockFirestoreService()
export const storageService: StorageService = new MockStorageService()
