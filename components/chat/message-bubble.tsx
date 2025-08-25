import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { Message, User } from "@/lib/types"
import { formatDistanceToNow } from "date-fns"

interface MessageBubbleProps {
  message: Message
  sender: User
  isOwn: boolean
}

export function MessageBubble({ message, sender, isOwn }: MessageBubbleProps) {
  return (
    <div className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
      <div
        className={`flex items-end space-x-2 max-w-xs lg:max-w-md ${isOwn ? "flex-row-reverse space-x-reverse" : ""}`}
      >
        {!isOwn && (
          <Avatar className="h-6 w-6">
            <AvatarImage src={sender.avatar || "/placeholder.svg"} />
            <AvatarFallback className="text-xs">
              {sender.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </AvatarFallback>
          </Avatar>
        )}

        <div className={`px-3 py-2 rounded-lg ${isOwn ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-900"}`}>
          <p className="text-sm">{message.content}</p>
          <p className={`text-xs mt-1 ${isOwn ? "text-blue-100" : "text-gray-500"}`}>
            {formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}
          </p>
        </div>
      </div>
    </div>
  )
}
