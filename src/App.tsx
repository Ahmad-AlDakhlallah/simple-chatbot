import { useEffect, useRef, useState } from "react"
import axios from "axios"
import ReactMarkdown from "react-markdown"
import "./App.css"
type Message = {
  role: "user" | "assistant"
  content: string
}
export default function App() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])
  const sendMessage = async (event: any) => {
    event.preventDefault()
    const text = input.trim()
    if (!text || loading) return
    const userMessage: Message = { role: "user", content: text }
    const updatedMessages = [...messages, userMessage]
    setMessages([...updatedMessages, { role: "assistant", content: "" }])
    setInput("")
    setLoading(true)
    try {
      const response = await axios.post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          model: "openrouter/free",
          stream: false,
          messages: updatedMessages,
        },
        {
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_API}`,
            "Content-Type": "application/json",
          },
        }
      )
      const reply = response.data.choices?.[0]?.message?.content
      setMessages((previous) => [
        ...previous.slice(0, -1),
        { role: "assistant", content: reply || "I could not answer that." },
      ])
    } catch {
      setMessages((previous) => [
        ...previous.slice(0, -1),
        { role: "assistant", content: "Something went wrong. Please try again." },
      ])
    } finally {
      setLoading(false)
    }
  }
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="mb-6 text-center text-2xl font-bold">AI Chatbot</h1>
      <div className="mb-4 h-[400px] overflow-y-auto rounded border border-gray-300 bg-white p-4 shadow-sm">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`mb-4 flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[75%] rounded-xl p-3 leading-relaxed shadow-sm [&_ul]:list-disc [&_ul]:pl-5 ${message.role === "user"
                ? "bg-blue-600 text-white"
                : "bg-gray-100"
                }`}
            >
              <ReactMarkdown>{message.content || "..."}</ReactMarkdown>
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>
      <form className="flex" onSubmit={sendMessage}>
        <input
          className="flex-1 rounded-l border border-gray-300 px-3 py-2 outline-none disabled:bg-gray-100"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Type a message..."
          disabled={loading}
        />
        <button
          className="rounded-r bg-green-600 px-4 py-2 text-white disabled:opacity-50"
          disabled={loading}
          type="submit"
        >
          {loading ? "Sending..." : "Send"}
        </button>
      </form>
    </div>
  )
}