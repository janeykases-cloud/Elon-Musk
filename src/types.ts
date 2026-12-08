export type TopicCategory = "上太空計劃" | "科技知識" | "夢想與理念" | "改善人類未來";

export type ActiveView = "interview" | "guide" | "notes";

export type FontScale = "standard" | "large" | "xlarge";

export type VoiceOption = "Charon" | "Fenrir";

export interface ClassroomSettings {
  fontScale: FontScale;
  autoPlayVoice: boolean;
  playbackRate: number;
  voiceName: VoiceOption;
}

export interface AttachedImage {
  dataUrl: string;
  base64: string;
  mimeType: string;
  fileName: string;
}

export interface InterviewMessage {
  id: string;
  role: "student" | "musk";
  text: string;
  timestamp: string;
  topicCategory?: TopicCategory;
  followUpSuggestions?: string[];
  imagePreviewUrl?: string;
  isGreeting?: boolean;
}

export interface StarterPrompt {
  id: string;
  category: TopicCategory;
  question: string;
  hint: string;
}
