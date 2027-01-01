import type { IconName } from "@/components/icon";

export type ContactTopic = { id: string; icon: IconName; label: string; /** Below its button. Part of the label. */ short: string; /** What the sentence of the form says. */ phrase: string; /** What the message is about once it is sent. */ subject: string; hint: string };

export const contactTopics: readonly ContactTopic[] = [
  {
    id: "internship",
    icon: "briefcase",
    label: "SDE / Internship Opportunity",
    short: "Internship",
    phrase: "an internship",
    subject: "SDE / Internship Opportunity Discussion",
    hint: "Tell me about the role, company/team, tech stack, and location (remote or on-site)...",
  },
  {
    id: "collaboration",
    icon: "rocket",
    label: "Project Collaboration",
    short: "Project",
    phrase: "a project",
    subject: "Project Collaboration Proposal",
    hint: "Tell me about your project idea, goals, timeline, and how we could build it together...",
  },
  {
    id: "chat",
    icon: "coffee",
    label: "Tech Chat / Coffee",
    short: "Tech Chat",
    phrase: "tech over coffee",
    subject: "Informal Tech Chat & Discussion",
    hint: "What topics would you like to explore? (e.g. system design, full-stack architectures, AI)...",
  },
  {
    id: "repograde",
    icon: "chart",
    label: "Feedback on RepoGrade",
    short: "RepoGrade",
    phrase: "RepoGrade",
    subject: "Feedback & Ideas for RepoGrade",
    hint: "Share your thoughts, suggestions, feature ideas, or issues with RepoGrade AST code scoring...",
  },
  {
    id: "meetos",
    icon: "monitor",
    label: "Feedback on MeetOS",
    short: "MeetOS",
    phrase: "MeetOS",
    subject: "Feedback & Ideas for MeetOS",
    hint: "Tell me what worked well on the MeetOS desktop and where you got stuck.",
  },
];

export const contactCopy = {
  title: "Have an Interesting Idea?",
  /** The title again, split where the weight changes. */
  titleParts: ["Have an", "Interesting Idea?"],
  description: "I'm always interested in building useful software, exploring challenging technical problems, and collaborating on meaningful projects. If you're working on an interesting idea, want to discuss technology, or see an opportunity to collaborate, I'd be glad to connect.",
  formTitle: "Start a conversation",
  topicTitle: "What would you like to discuss?",
  topicHint: "A topic fills in the sentence below. You can also write your own.",
  /** The form reads like one sentence. Each part: the words before the blank, and what the empty blank says. */
  sentence: {
    name: ["Hi Meet, I'm", "your name"],
    subject: ["Let's talk about", "your idea"],
    email: ["Write back to", "your email"],
  },
  allRequired: "All fields are required.",
  name: "Your name",
  email: "Your email",
  subject: "Subject",
  message: "Message",
  messageHint: "Tell me a little about your idea...",
  send: "Send",
  sending: "Sending...",
  retry: "Try again",
  emailApp: "Or open email app",
  sendHint: "Your message goes out from this page. You don't need an email app.",
  defaultSubject: "Portfolio Inquiry",
  sentTitle: "Message Sent Directly!",
  sentText: "Thank you for reaching out. Your message has been routed to Meet's inbox and you'll receive a response shortly.",
  sendAnother: "Send Another Message",
  linksTitle: "Find me online",
  resume: "View Resume",
  errors: {
    nameRequired: "Enter your name.",
    emailRequired: "Enter your email address.",
    emailInvalid: "Enter a valid email address.",
    nameTooLong: "Keep your name under 100 characters.",
    subjectRequired: "Enter a subject.",
    subjectTooLong: "Keep the subject under 160 characters.",
    messageRequired: "Enter a message.",
    messageTooLong: "Keep your message under 5,000 characters.",
  },
  failures: {
    unavailable: "Online delivery is currently unavailable. Your draft is still here. You can open it in your email app below.",
    rejected: "Your message could not be sent. Try again or open your draft in your email app below.",
    offline: "Unable to connect. Your draft is still here. Try again or open it in your email app below.",
  },
} as const;
