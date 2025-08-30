import { getApps, initializeApp, cert } from "firebase-admin/app"
import { getFirestore } from "firebase-admin/firestore"
import { getStorage } from "firebase-admin/storage"

function normalizePK(input?: string | null) {
  if (!input) return undefined
  return input.replace(/^"|"$/g, "").replace(/\\n/g, "\n")
}

function fromBase64(b64?: string | null) {
  if (!b64) return undefined
  try { return Buffer.from(b64, "base64").toString("utf8") } catch { return undefined }
}

const saB64 = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64
const pkB64 = process.env.FIREBASE_PRIVATE_KEY_BASE64

let projectId = process.env.FIREBASE_PROJECT_ID || undefined
let clientEmail = process.env.FIREBASE_CLIENT_EMAIL || undefined
let privateKey = normalizePK(process.env.FIREBASE_PRIVATE_KEY)
const storageBucket = process.env.FIREBASE_STORAGE_BUCKET || undefined

// Allow full SA JSON via base64
if (saB64 && (!projectId || !clientEmail || !privateKey)) {
  const json = fromBase64(saB64)
  if (json) {
    try {
      const sa = JSON.parse(json)
      projectId = projectId || sa.project_id
      clientEmail = clientEmail || sa.client_email
      privateKey = privateKey || sa.private_key
    } catch {}
  }
}

// Allow private key via base64
if (!privateKey && pkB64) {
  privateKey = fromBase64(pkB64)
}

if (!projectId || !clientEmail || !privateKey) {
  throw new Error(
    [
      "Firebase Admin env vars missing.",
      `FIREBASE_PROJECT_ID present? ${!!projectId}`,
      `FIREBASE_CLIENT_EMAIL present? ${!!clientEmail}`,
      `FIREBASE_PRIVATE_KEY present? ${!!privateKey} (or FIREBASE_PRIVATE_KEY_BASE64 / FIREBASE_SERVICE_ACCOUNT_BASE64)`,
      "Check .env.local and restart dev server.",
    ].join(" ")
  )
}

const app =
  getApps()[0] ||
  initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
    ...(storageBucket ? { storageBucket } : {}),
  })

export const db = getFirestore(app)
export const bucket = storageBucket ? getStorage(app).bucket(storageBucket) : null

