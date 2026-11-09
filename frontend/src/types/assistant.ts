export type AssistantRole = "user" | "assistant";

export interface AssistantMessage {
  id: string;
  role: AssistantRole;
  content: string;
  createdAt?: string;
}

export interface AssistantJob {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  jobType: string;
  url: string;
}

export interface AssistantAction {
  label: string;
  href: string;
  kind: "primary" | "secondary" | string;
}

export interface AssistantChatResponse {
  conversationId: string;
  title: string;
  message: AssistantMessage;
  jobs: AssistantJob[];
  actions: AssistantAction[];
  suggestions?: string[];
  provider: string;
}

export interface AssistantConversationSummary {
  id: string;
  title: string;
  updatedAt: string;
  messageCount: number;
}

export interface AssistantConversationDetail {
  id: string;
  title: string;
  updatedAt: string;
  messages: AssistantMessage[];
}
