import { ObservationsPage } from "@/components/observations/observations-page"

const now = new Date()
const d = (offset: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset).toISOString()

const DEMO_OBSERVATIONS = [
  { id: "o1", child_id: "1", teacher_id: "demo", category: "Radošā darbība", talent_trait: "Mākslinieciskais talants", development_direction: null, voice_transcript: null, positive_observation: "Anna ar lielu aizrautību zīmēja krāsainus zirnekļus. Viņas darbs bija ļoti detalizēts un radošs.", developmental_observation: "Vēl veidojas spēja sadarboties kopīgos mākslas projektos.", teacher_note: "Ieteikt mākslas pulciņu.", created_at: d(1), updated_at: d(1), child: { id: "1", name: "Anna", surname: "Kalniņa" } },
  { id: "o2", child_id: "1", teacher_id: "demo", category: "Valodas attīstība", talent_trait: "Valodas dāvana", development_direction: null, voice_transcript: null, positive_observation: "Anna pastāstīja plašu stāstu par savu nedēļas nogali, izmantojot bagātu vārdu krājumu.", developmental_observation: null, teacher_note: null, created_at: d(3), updated_at: d(3), child: { id: "1", name: "Anna", surname: "Kalniņa" } },
  { id: "o3", child_id: "2", teacher_id: "demo", category: "Fiziskā attīstība", talent_trait: "Fiziski aktīvs", development_direction: "Motorikas attīstība", voice_transcript: null, positive_observation: "Jānis demonstrēja izcilu koordināciju rotaļu laukumā — veiksmīgi izmantoja visas sporta ierīces.", developmental_observation: "Turpināt attīstīt smalkās motorikas prasmes.", teacher_note: null, created_at: d(5), updated_at: d(5), child: { id: "2", name: "Jānis", surname: "Bērziņš" } },
  { id: "o4", child_id: "3", teacher_id: "demo", category: "Sociālā un emocionālā attīstība", talent_trait: "Empātija un rūpēšanās", development_direction: null, voice_transcript: null, positive_observation: "Marta palīdzēja biedram, kurš bija sarūgtināts, un mierināja viņu ļoti jūtīgi.", developmental_observation: null, teacher_note: "Apbrīnojama empātija tik jaunā vecumā.", created_at: d(7), updated_at: d(7), child: { id: "3", name: "Marta", surname: "Liepiņa" } },
]

const DEMO_CHILDREN = [
  { id: "1", name: "Anna", surname: "Kalniņa" },
  { id: "2", name: "Jānis", surname: "Bērziņš" },
  { id: "3", name: "Marta", surname: "Liepiņa" },
  { id: "4", name: "Pēteris", surname: "Ozoliņš" },
]

export default async function NoverojumiPage() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const isConfigured = supabaseUrl?.startsWith("http") === true

  if (!isConfigured) {
    return <ObservationsPage initialObservations={DEMO_OBSERVATIONS as any} children={DEMO_CHILDREN} teacherId="demo" />
  }

  const { createClient } = await import("@/lib/supabase/server")
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: observations } = await supabase
    .from("observations").select("*, child:children(id, name, surname)")
    .eq("teacher_id", user!.id).order("created_at", { ascending: false }).limit(100)

  const { data: children } = await supabase
    .from("children").select("id, name, surname").eq("teacher_id", user!.id).order("surname")

  return <ObservationsPage initialObservations={observations ?? []} children={children ?? []} teacherId={user!.id} />
}
