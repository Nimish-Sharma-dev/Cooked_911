export type User = {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
};

export type Meme = {
  id: string;
  image_url: string | null;
  text_content: string | null;
  likes: number;
  report_count: number;
  created_at: string;
  user_has_liked?: boolean;
};

export type MemeComment = {
  id: string;
  meme_id: string;
  content: string;
  created_at: string;
};

export type Sticker = {
  id: string;
  image_url: string;
  category: string;
  tags: string[];
  pack_id: string | null;
  created_by: string;
  created_at: string;
};

export type StickerPack = {
  id: string;
  name: string;
  theme: string;
  description: string | null;
  cover_image_url: string | null;
  sticker_count: number;
  created_at: string;
  stickers?: Sticker[];
};

export type GameScore = {
  id: string;
  user_id: string;
  score: number;
  created_at: string;
  user?: {
    full_name: string | null;
    avatar_url: string | null;
  };
};
