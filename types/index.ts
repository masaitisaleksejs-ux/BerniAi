export type UserRole = "teacher" | "admin" | "specialist"

export interface User {
  id: string
  email: string
  full_name: string
  avatar_url?: string
  role: UserRole
  institution_id?: string
  created_at: string
}

export interface Institution {
  id: string
  name: string
  address?: string
  created_at: string
}

export interface Group {
  id: string
  name: string
  age_range?: string
  teacher_id: string
  institution_id?: string
  created_at: string
  _count?: { children: number }
}

export interface Child {
  id: string
  name: string
  surname: string
  birth_date: string
  group_id?: string
  group?: Group
  profile_image_url?: string
  notes?: string
  teacher_id: string
  created_at: string
  updated_at: string
  _observations_count?: number
}

export type ObservationCategory =
  | "Sociālā un emocionālā attīstība"
  | "Kognitīvā attīstība"
  | "Valodas attīstība"
  | "Fiziskā attīstība"
  | "Radošā darbība"
  | "Pašapkalpošanās prasmes"
  | "Matemātiskā domāšana"
  | "Dabaszinātņu izpratne"

export type TalentTrait =
  | "Mākslinieciskais talants"
  | "Muzikālais talants"
  | "Fiziski aktīvs"
  | "Valodas dāvana"
  | "Matemātiskā domāšana"
  | "Sociālā vadība"
  | "Radošā iztēle"
  | "Empātija un rūpēšanās"
  | "Zinātkāre un pētniecība"
  | "Tehnoloģiskā apdāvinātība"

export type DevelopmentDirection =
  | "Emocionālā regulācija"
  | "Sociālā saskarsme"
  | "Valodas bagātināšana"
  | "Motorikas attīstība"
  | "Koncentrēšanās spējas"
  | "Pašapziņas veidošana"
  | "Radošuma veicināšana"
  | "Loģiskā domāšana"
  | "Patstāvība"
  | "Sadarbības prasmes"

export interface Observation {
  id: string
  child_id: string
  child?: Child
  teacher_id: string
  teacher?: User
  category: ObservationCategory
  talent_trait?: TalentTrait
  development_direction?: DevelopmentDirection
  positive_observation: string
  developmental_observation?: string
  teacher_note?: string
  voice_transcript?: string
  created_at: string
  updated_at: string
}

export interface AIReport {
  id: string
  child_id: string
  child?: Child
  teacher_id: string
  report_type: "monthly_summary" | "talent_trends" | "recommendations" | "assessment" | "group_report"
  content: string
  metadata?: Record<string, unknown>
  created_at: string
}

export interface GeneratedDocument {
  id: string
  child_id?: string
  teacher_id: string
  document_type: "pdf" | "word" | "csv" | "xlsx"
  file_url?: string
  file_name: string
  created_at: string
}

export interface ActivityLog {
  id: string
  user_id: string
  action: string
  entity_type: string
  entity_id?: string
  metadata?: Record<string, unknown>
  created_at: string
}

export interface ObservationFormData {
  category: ObservationCategory
  talent_trait?: TalentTrait
  development_direction?: DevelopmentDirection
  positive_observation: string
  developmental_observation?: string
  teacher_note?: string
  voice_transcript?: string
}

export interface ChildStats {
  total_observations: number
  categories_breakdown: Record<string, number>
  talent_traits_breakdown: Record<string, number>
  monthly_trend: Array<{ month: string; count: number }>
  top_strengths: string[]
  development_areas: string[]
}

export interface DashboardStats {
  total_children: number
  total_observations: number
  observations_this_month: number
  ai_reports_generated: number
  active_groups: number
  recent_activity: ActivityLog[]
}
