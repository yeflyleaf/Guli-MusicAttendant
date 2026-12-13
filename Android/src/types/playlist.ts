export interface Playlist {
  id: number
  name: string
  description: string | null
  cover_path: string | null
  song_count: number
  created_at: string
  updated_at: string
  first_cover?: string | null
}

export interface PlaylistCreateDTO {
  name: string
  description?: string
  coverPath?: string
}
