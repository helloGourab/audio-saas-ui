export interface Track {
  artistName?: string;
  coverArtUrl?: string | null;
  artist?: { artistName: string } | null;
  album?: { coverArtUrl: string | null } | null;
  id: string;
  artistId: string;
  albumId: string | null;
  trackNumber: number | null;
  title: string;
  durationSeconds: number;
  audioUrl: string;
  state: string; // processing | ready | failed | deleted
  createdAt: string;
  playCount: number;
  likeCount: number;
  isLiked: boolean;
}

export interface ArtistProfile {
  id: string;
  artistName: string;
  bio?: string | null;
}

export interface Follower {
  id: string;
  displayName: string;
  followedAt: string;
}

export interface PublicArtistProfile {
  id: string;
  userId: string;
  artistName: string;
  bio: string | null;
  verified: boolean;
  createdAt: string;
  albums: Album[];
  avatarUrl?: string | null;
  profileImageUrl?: string | null;
  tracks: Track[];
  _count: {
    followers: number;
    tracks: number;
    albums: number;
  };
}

export interface Album {
  id: string;
  artistId: string;
  title: string;
  coverArtUrl: string | null;
  releaseDate: string | null;
  status: "DRAFT" | "PUBLISHED";
  createdAt: string;
  deletedAt: string | null;
  tracks?: Track[];
}

export interface Playlist {
  id: string;
  userId: string;
  name: string;
  thumbnailUrl: string | null;
  isPublic: boolean;
  createdAt: string;
  tracks?: (Track & { position: number; addedAt: string })[];
}

export type UserTier = "FREE" | "LITE" | "PRO";

export interface DbUser {
  id: string;
  email: string;
  displayName: string;
  stripeCustomerId: string | null;
  tier: UserTier;
  createdAt: string;
  isBlocked: boolean;
  deletedAt: string | null;
  artistProfile: {
    id: string;
    userId: string;
    artistName: string;
    bio: string | null;
    verified: boolean;
    createdAt: string;
  } | null;
  managedProfiles: Array<{
    id: string;
    userId: string;
    artistName: string;
    bio: string | null;
    verified: boolean;
    createdAt: string;
  }>;
  playlists: Playlist[];
}
