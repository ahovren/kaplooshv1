import type { Listing, User, PartnerOffer, Valuation, Conversation, Message } from "./schemas"

// Mock users
export const mockUsers: User[] = [
  {
    uid: "user-1",
    displayName: "John Doe",
    email: "john@example.com",
    emailVerified: true,
    role: "seller",
    photoURL: "/placeholder.svg?height=40&width=40",
    createdAt: new Date("2024-01-15"),
    partnerOfferSeen: false,
  },
  {
    uid: "user-2",
    displayName: "Jane Smith",
    email: "jane@example.com",
    emailVerified: true,
    role: "buyer",
    photoURL: "/placeholder.svg?height=40&width=40",
    createdAt: new Date("2024-02-20"),
    partnerOfferSeen: true,
  },
  {
    uid: "user-3",
    displayName: "Mike Johnson",
    email: "mike@example.com",
    emailVerified: true,
    role: "buyer",
    photoURL: "/placeholder.svg?height=40&width=40",
    createdAt: new Date("2024-02-25"),
    partnerOfferSeen: false,
  },
  {
    uid: "user-4",
    displayName: "Sarah Wilson",
    email: "sarah@example.com",
    emailVerified: true,
    role: "buyer",
    photoURL: "/placeholder.svg?height=40&width=40",
    createdAt: new Date("2024-02-22"),
    partnerOfferSeen: true,
  },
]

// Mock listings
export const mockListings: Listing[] = [
  {
    id: "listing-1",
    ownerId: "user-1",
    title: "Profitable SaaS Tool for Content Creators",
    summary:
      "A comprehensive social media management platform that helps content creators schedule posts, analyze performance, and grow their audience. Built with React and Node.js, serving 2,500+ active users with $15K MRR.",
    category: "saas",
    monetization: "subscription",
    askingPrice: 450000,
    revenue: 180000,
    profit: 108000,
    trailing12: 180000,
    traffic: 25000,
    techStack: ["React", "Node.js", "PostgreSQL", "Redis", "AWS"],
    assets: ["domain", "codebase", "customer-list", "documentation"],
    status: "live",
    createdAt: new Date("2024-01-20"),
    updatedAt: new Date("2024-01-20"),
    ndaRequired: true,
    sensitive: {
      repoUrls: ["https://github.com/example/saas-tool"],
      domain: "https://socialmediamanager.com",
      analyticsLinks: ["https://analytics.google.com/dashboard"],
      docs: ["API documentation", "User manual", "Technical specifications"],
    },
  },
  {
    id: "listing-2",
    ownerId: "user-1",
    title: "E-commerce Store - Home & Garden Niche",
    summary:
      "Established Shopify store selling premium home and garden products. Strong brand presence with 10K+ email subscribers and consistent growth. Includes inventory, supplier relationships, and marketing assets.",
    category: "ecommerce",
    monetization: "ecommerce",
    askingPrice: 125000,
    revenue: 240000,
    profit: 72000,
    trailing12: 240000,
    traffic: 45000,
    techStack: ["Shopify", "JavaScript", "Liquid"],
    assets: ["inventory", "supplier-contracts", "brand-assets", "email-list"],
    status: "live",
    createdAt: new Date("2024-02-01"),
    updatedAt: new Date("2024-02-01"),
    ndaRequired: true,
  },
  {
    id: "listing-3",
    ownerId: "user-1",
    title: "Newsletter with 50K Subscribers - Tech Industry",
    summary:
      "Weekly tech newsletter covering startup news, product launches, and industry insights. Monetized through sponsorships and affiliate marketing. Consistent open rates of 35%+ and growing subscriber base.",
    category: "newsletter",
    monetization: "advertising",
    askingPrice: 85000,
    revenue: 48000,
    profit: 38400,
    trailing12: 48000,
    traffic: 12000,
    techStack: ["ConvertKit", "WordPress", "Zapier"],
    assets: ["subscriber-list", "content-archive", "sponsor-relationships"],
    status: "under_offer",
    createdAt: new Date("2024-02-10"),
    updatedAt: new Date("2024-02-15"),
    ndaRequired: false,
  },
]

// Mock partner offers
export const mockPartnerOffers: PartnerOffer[] = [
  {
    id: "partner-1",
    name: "Shopify",
    logo: "/placeholder.svg?height=60&width=120",
    url: "https://shopify.com/partners",
    description: "Get 3 months free on Shopify Plus for your e-commerce business",
    terms: "Valid for new Shopify Plus customers only",
    tag: "E-commerce",
    isActive: true,
  },
  {
    id: "partner-2",
    name: "Chase Bank",
    logo: "/placeholder.svg?height=60&width=120",
    url: "https://chase.com/business",
    description: "Business banking solutions with $500 bonus for new accounts",
    terms: "Minimum $25,000 deposit required",
    tag: "Banking",
    isActive: true,
  },
  {
    id: "partner-3",
    name: "Dell Technologies",
    logo: "/placeholder.svg?height=60&width=120",
    url: "https://dell.com/business",
    description: "20% off business laptops and servers for Kaploosh members",
    terms: "Valid through end of quarter",
    tag: "Technology",
    isActive: true,
  },
  {
    id: "partner-4",
    name: "Verizon Business",
    logo: "/placeholder.svg?height=60&width=120",
    url: "https://verizon.com/business",
    description: "Enterprise connectivity solutions with special pricing",
    terms: "12-month minimum contract",
    tag: "Telecommunications",
    isActive: true,
  },
  {
    id: "partner-5",
    name: "United Airlines",
    logo: "/placeholder.svg?height=60&width=120",
    url: "https://united.com/business",
    description: "Business travel rewards and priority booking",
    terms: "MileagePlus Business membership required",
    tag: "Travel",
    isActive: true,
  },
]

// Mock valuations
export const mockValuations: Valuation[] = [
  {
    id: "valuation-1",
    userId: "user-2",
    inputs: {
      revenue: 120000,
      profit: 72000,
      growth: 25,
      churn: 5,
      channelMix: {
        organic: 40,
        paid: 35,
        referral: 15,
        direct: 10,
      },
      age: 2,
      niche: "SaaS",
      tech: ["React", "Node.js", "PostgreSQL"],
    },
    output: {
      rangeMin: 280000,
      rangeMax: 420000,
      commentary:
        "Strong fundamentals with good growth rate and low churn. The diverse channel mix and modern tech stack support the higher end of the valuation range. Consider the 2-year age as a positive factor for stability.",
    },
    createdAt: new Date("2024-02-05"),
  },
]

// Mock conversations
export const mockConversations: Conversation[] = [
  {
    id: "conv-1",
    participants: [
      { id: "user-1", name: "John Doe", avatar: "/placeholder.svg?height=40&width=40" },
      { id: "user-2", name: "Jane Smith", avatar: "/placeholder.svg?height=40&width=40" },
    ],
    listing: {
      id: "listing-1",
      title: "Profitable SaaS Tool for Content Creators",
    },
    lastMessage: {
      id: "msg-3",
      conversationId: "conv-1",
      senderId: "user-1",
      content: "I can provide more details about the tech stack and user metrics if you're interested.",
      timestamp: new Date("2024-02-20T14:30:00").toISOString(),
      type: "text",
    },
    unreadCount: 1,
    createdAt: new Date("2024-02-18T10:00:00").toISOString(),
    updatedAt: new Date("2024-02-20T14:30:00").toISOString(),
  },
  {
    id: "conv-2",
    participants: [
      { id: "user-1", name: "John Doe", avatar: "/placeholder.svg?height=40&width=40" },
      { id: "user-3", name: "Mike Johnson", avatar: "/placeholder.svg?height=40&width=40" },
    ],
    listing: {
      id: "listing-2",
      title: "E-commerce Store - Home & Garden Niche",
    },
    lastMessage: {
      id: "msg-6",
      conversationId: "conv-2",
      senderId: "user-3",
      content: "What's the average order value and customer acquisition cost?",
      timestamp: new Date("2024-02-19T16:45:00").toISOString(),
      type: "text",
    },
    unreadCount: 0,
    createdAt: new Date("2024-02-19T09:15:00").toISOString(),
    updatedAt: new Date("2024-02-19T16:45:00").toISOString(),
  },
  {
    id: "conv-3",
    participants: [
      { id: "user-2", name: "Jane Smith", avatar: "/placeholder.svg?height=40&width=40" },
      { id: "user-4", name: "Sarah Wilson", avatar: "/placeholder.svg?height=40&width=40" },
    ],
    listing: {
      id: "listing-3",
      title: "Newsletter with 50K Subscribers - Tech Industry",
    },
    lastMessage: {
      id: "msg-9",
      conversationId: "conv-3",
      senderId: "user-4",
      content: "Thanks for the subscriber demographics breakdown. Very helpful!",
      timestamp: new Date("2024-02-18T11:20:00").toISOString(),
      type: "text",
    },
    unreadCount: 0,
    createdAt: new Date("2024-02-17T14:30:00").toISOString(),
    updatedAt: new Date("2024-02-18T11:20:00").toISOString(),
  },
]

// Mock messages
export const mockMessages: Message[] = [
  // Conversation 1 messages
  {
    id: "msg-1",
    conversationId: "conv-1",
    senderId: "user-2",
    content: "Hi John, I'm very interested in your SaaS tool. Could you tell me more about the user retention rates?",
    timestamp: new Date("2024-02-18T10:15:00").toISOString(),
    type: "text",
  },
  {
    id: "msg-2",
    conversationId: "conv-1",
    senderId: "user-1",
    content:
      "Hi Jane! Thanks for your interest. Our monthly retention rate is around 85%, and we've seen consistent growth over the past 18 months. The churn is mainly from free trial users who don't convert.",
    timestamp: new Date("2024-02-18T11:30:00").toISOString(),
    type: "text",
  },
  {
    id: "msg-3",
    conversationId: "conv-1",
    senderId: "user-1",
    content: "I can provide more details about the tech stack and user metrics if you're interested.",
    timestamp: new Date("2024-02-20T14:30:00").toISOString(),
    type: "text",
  },

  // Conversation 2 messages
  {
    id: "msg-4",
    conversationId: "conv-2",
    senderId: "user-3",
    content: "Hello! I'm interested in your e-commerce store. Can you share more about the supplier relationships?",
    timestamp: new Date("2024-02-19T09:30:00").toISOString(),
    type: "text",
  },
  {
    id: "msg-5",
    conversationId: "conv-2",
    senderId: "user-1",
    content:
      "Hi Mike! We have established relationships with 5 key suppliers, all with 2+ year contracts. The margins are healthy and there's room for negotiation on bulk orders.",
    timestamp: new Date("2024-02-19T10:45:00").toISOString(),
    type: "text",
  },
  {
    id: "msg-6",
    conversationId: "conv-2",
    senderId: "user-3",
    content: "What's the average order value and customer acquisition cost?",
    timestamp: new Date("2024-02-19T16:45:00").toISOString(),
    type: "text",
  },

  // Conversation 3 messages
  {
    id: "msg-7",
    conversationId: "conv-3",
    senderId: "user-2",
    content:
      "Hi Sarah, I saw your interest in the tech newsletter. What specific information would be helpful for your decision?",
    timestamp: new Date("2024-02-17T15:00:00").toISOString(),
    type: "text",
  },
  {
    id: "msg-8",
    conversationId: "conv-3",
    senderId: "user-4",
    content:
      "I'd love to know more about the subscriber demographics and engagement metrics. Also, how much time does it take to maintain weekly?",
    timestamp: new Date("2024-02-17T16:30:00").toISOString(),
    type: "text",
  },
  {
    id: "msg-9",
    conversationId: "conv-3",
    senderId: "user-4",
    content: "Thanks for the subscriber demographics breakdown. Very helpful!",
    timestamp: new Date("2024-02-18T11:20:00").toISOString(),
    type: "text",
  },
]

// Utility functions for mock data
export const getListingsByStatus = (status: Listing["status"]) => {
  return mockListings.filter((listing) => listing.status === status)
}

export const getListingsByCategory = (category: string) => {
  return mockListings.filter((listing) => listing.category === category)
}

export const getListingsByPriceRange = (min: number, max: number) => {
  return mockListings.filter((listing) => listing.askingPrice >= min && listing.askingPrice <= max)
}

export const searchListings = (query: string) => {
  const lowercaseQuery = query.toLowerCase()
  return mockListings.filter(
    (listing) =>
      listing.title.toLowerCase().includes(lowercaseQuery) ||
      listing.summary.toLowerCase().includes(lowercaseQuery) ||
      listing.category.toLowerCase().includes(lowercaseQuery),
  )
}
