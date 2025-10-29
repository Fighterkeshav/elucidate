// Mock data for the elucidate chat interface

export const mockRootProps = {
  user: {
    name: "Keshav",
    plan: "Free plan",
    avatar: "https://i.pravatar.cc/150?img=12"
  },
  recentChats: [
    {
      id: "1",
      title: "AI Comparison Inquiry"
    }
  ],
  selectedModel: "Grok 4 Fast" as const
};