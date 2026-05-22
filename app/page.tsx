import { redirect } from "next/navigation"

export default async function HomePage() {
  // Always redirect to login — auth check happens in middleware & dashboard layout
  redirect("/prieksvajs")
}
