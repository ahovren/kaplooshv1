import type { NDA, SignNDA } from "./schemas"
import { firestoreService } from "./firebase"

export class NDAService {
  private collection = "ndas"

  async signNDA(userId: string, data: SignNDA): Promise<NDA> {
    // Check if NDA already exists
    const existing = await this.checkNDA(userId, data.listingId)
    if (existing) {
      throw new Error("NDA already signed for this listing")
    }

    // Create new NDA record
    const nda: Omit<NDA, "id"> = {
      listingId: data.listingId,
      userId,
      signedAt: new Date(),
      ipHash: await this.getClientIPHash(),
      termsVersion: "1.0",
    }

    const id = await firestoreService.create(this.collection, nda)
    return { ...nda, id }
  }

  async checkNDA(userId: string, listingId: string): Promise<NDA | null> {
    const ndas = await firestoreService.query(this.collection, [
      { field: "userId", operator: "==", value: userId },
      { field: "listingId", operator: "==", value: listingId },
    ])

    return ndas.length > 0 ? ndas[0] : null
  }

  async getUserNDAs(userId: string): Promise<NDA[]> {
    return firestoreService.query(this.collection, [{ field: "userId", operator: "==", value: userId }])
  }

  async getListingNDAs(listingId: string): Promise<NDA[]> {
    return firestoreService.query(this.collection, [{ field: "listingId", operator: "==", value: listingId }])
  }

  async revokeNDA(ndaId: string): Promise<void> {
    await firestoreService.delete(this.collection, ndaId)
  }

  private async getClientIPHash(): Promise<string> {
    // In a real implementation, this would hash the client's IP address
    // For now, return a mock hash
    return `ip-hash-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  // Utility method to check if user can access sensitive content
  async canAccessSensitiveContent(userId: string, listingId: string): Promise<boolean> {
    const nda = await this.checkNDA(userId, listingId)
    return nda !== null
  }

  // Get NDA statistics for admin
  async getNDAStats(): Promise<{
    total: number
    thisMonth: number
    byListing: Record<string, number>
  }> {
    const allNDAs = await firestoreService.query(this.collection, [])
    const thisMonth = new Date()
    thisMonth.setMonth(thisMonth.getMonth() - 1)

    const thisMonthNDAs = allNDAs.filter((nda: NDA) => new Date(nda.signedAt) > thisMonth)

    const byListing = allNDAs.reduce(
      (acc: Record<string, number>, nda: NDA) => {
        acc[nda.listingId] = (acc[nda.listingId] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    return {
      total: allNDAs.length,
      thisMonth: thisMonthNDAs.length,
      byListing,
    }
  }
}

export const ndaService = new NDAService()
