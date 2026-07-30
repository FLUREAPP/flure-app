export interface UserProfile {
  uid: string;
  email: string;
  birthDate?: string;
  age?: number;
  gender?: string;
  avatar?: string;
  profileCompleted: boolean;
  createdAt?: string;
}

export interface Post {
  id: string;
  authorUid: string;
  authorAvatar: string;
  content: string;
  likes: string[];
  likeCount: number;
  commentCount: number;
  createdAt: string | number;
  isLiked?: boolean;
  isOwner?: boolean;
}

export interface Comment {
  id: string;
  postId: string;
  authorUid: string;
  authorAvatar: string;
  content: string;
  createdAt: string | number;
  isOwner?: boolean;
  isPostOwner?: boolean;
}

export interface AuthState {
  user: UserProfile | null;
  token: string | null;
  loading: boolean;
}
