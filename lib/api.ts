import type {
  User,
  Listing,
  CreateListing,
  NDA,
  SignNDA,
  Offer,
  CreateOffer,
  Transaction,
  InitiateTransaction,
  Message,
  SendMessage,
  Valuation,
  CreateValuation,
  PartnerOffer,
  ListingFilters,
} from "./schemas"

// API response types
export interface ApiResponse<T> {
  data: T
  success: boolean
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  success: boolean
}

// API client class
export class ApiClient {
  private baseUrl: string

  constructor(baseUrl = "/api") {
    this.baseUrl = baseUrl
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`

    const config: RequestInit = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    }

    // Add auth token if available
    const token = localStorage.getItem("auth-token")
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      }
    }

    const response = await fetch(url, config)

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "Network error" }))
      throw new Error(error.message || `HTTP ${response.status}`)
    }

    return response.json()
  }

  // Auth endpoints
  async getMe(): Promise<ApiResponse<User>> {
    return this.request("/me")
  }

  // Listing endpoints
  async getListings(filters: ListingFilters): Promise<PaginatedResponse<Listing>> {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        params.append(key, value.toString())
      }
    })
    return this.request(`/listings?${params}`)
  }

  async getListing(id: string): Promise<ApiResponse<Listing>> {
    return this.request(`/listings/${id}`)
  }

  async createListing(data: CreateListing): Promise<ApiResponse<Listing>> {
    return this.request("/listings", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateListing(id: string, data: Partial<CreateListing>): Promise<ApiResponse<Listing>> {
    return this.request(`/listings/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    })
  }

  async deleteListing(id: string): Promise<ApiResponse<void>> {
    return this.request(`/listings/${id}`, {
      method: "DELETE",
    })
  }

  // NDA endpoints
  async signNDA(data: SignNDA): Promise<ApiResponse<NDA>> {
    return this.request(`/nda/${data.listingId}/sign`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async checkNDA(listingId: string): Promise<ApiResponse<{ signed: boolean; nda?: NDA }>> {
    return this.request(`/nda/${listingId}/check`)
  }

  // Offer endpoints
  async createOffer(data: CreateOffer): Promise<ApiResponse<Offer>> {
    return this.request("/offers", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async getOffers(listingId?: string): Promise<ApiResponse<Offer[]>> {
    const params = listingId ? `?listingId=${listingId}` : ""
    return this.request(`/offers${params}`)
  }

  async updateOfferStatus(id: string, status: Offer["status"]): Promise<ApiResponse<Offer>> {
    return this.request(`/offers/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    })
  }

  // Transaction endpoints
  async initiateTransaction(data: InitiateTransaction): Promise<ApiResponse<Transaction>> {
    return this.request("/checkout/initiate", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async getTransaction(id: string): Promise<ApiResponse<Transaction>> {
    return this.request(`/transactions/${id}`)
  }

  async getTransactions(): Promise<ApiResponse<Transaction[]>> {
    return this.request("/transactions")
  }

  // Message endpoints
  async sendMessage(data: SendMessage): Promise<ApiResponse<Message>> {
    return this.request(`/messages/${data.threadId}`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async getMessages(threadId: string): Promise<ApiResponse<Message[]>> {
    return this.request(`/messages/${threadId}`)
  }

  async markMessageAsRead(messageId: string): Promise<ApiResponse<void>> {
    return this.request(`/messages/${messageId}/read`, {
      method: "POST",
    })
  }

  // Valuation endpoints
  async createValuation(data: CreateValuation): Promise<ApiResponse<Valuation>> {
    return this.request("/valuations", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async getValuations(): Promise<ApiResponse<Valuation[]>> {
    return this.request("/valuations")
  }

  async getValuation(id: string): Promise<ApiResponse<Valuation>> {
    return this.request(`/valuations/${id}`)
  }

  // Partner offer endpoints
  async getPartnerOffers(): Promise<ApiResponse<PartnerOffer[]>> {
    return this.request("/partner-offers")
  }

  async markPartnerOfferSeen(): Promise<ApiResponse<void>> {
    return this.request("/partner-offers/seen", {
      method: "POST",
    })
  }
}

// Export singleton instance
export const apiClient = new ApiClient()

// Utility functions for common API patterns
export const handleApiError = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message
  }
  return "An unexpected error occurred"
}

export const withRetry = async <T>(\
  fn: () => Promise<T>,\
  retries: number = 3,\
  delay: number = 1000,\
)
: Promise<T> =>
{
  try {
    return await fn()
  } catch (error) {
    if (retries > 0) {
      await new Promise((resolve) => setTimeout(resolve, delay))
      return withRetry(fn, retries - 1, delay * 2)
    }
    throw error
  }
}
