import type { Child, Observation } from "@/types"

const BASE_SYSTEM = `Tu esi pieredzējis pirmsskolas izglītības speciālists un AI asistents, kas palīdz pedagogiem Latvijā.
Tev ir dziļas zināšanas par bērnu attīstību, pirmsskolas pedagoģiju un Latvijas izglītības sistēmu.
Raksti tikai latviski. Tonis ir silts, profesionāls un atbalstošs.
SVARĪGI: Balsties tikai uz sniegtajiem novērojumu datiem. Nepiedomā faktus. Ja datu nepietiek, norādi to.
Ja kaut kas ir neskaidrs, pievieno piezīmi: "(Dati nepietiekami, lai izdarītu pilnīgus secinājumus)".`

export function buildChildContext(child: Child, observations: Observation[]) {
  const obsText = observations
    .slice(0, 20)
    .map(
      (o) =>
        `[${o.created_at.slice(0, 10)}] Kategorija: ${o.category}` +
        (o.talent_trait ? ` | Talants: ${o.talent_trait}` : "") +
        (o.development_direction ? ` | Attīstības virziens: ${o.development_direction}` : "") +
        `\nPozitīvais: ${o.positive_observation}` +
        (o.developmental_observation ? `\nAttīstāmais: ${o.developmental_observation}` : "") +
        (o.teacher_note ? `\nPiezīme: ${o.teacher_note}` : "")
    )
    .join("\n\n")

  const age = child.birth_date
    ? `Dzimšanas datums: ${child.birth_date}`
    : "Vecums nav norādīts"

  return `Bērns: ${child.name} ${child.surname}
${age}
Kopējais novērojumu skaits: ${observations.length}

NOVĒROJUMI:
${obsText || "Nav neviena novērojuma."}`
}

export function getMonthlySummaryPrompt(child: Child, observations: Observation[], month: string) {
  const system = BASE_SYSTEM + `\nŠoreiz tu raksti mēneša kopsavilkumu bērnam.`
  const user = `${buildChildContext(child, observations)}

Lūdzu sagatavo detalizētu mēneša kopsavilkumu par ${month} šim bērnam.

Strukturē šādi:
## 🌟 Stiprās puses un sasniegumi
## 💬 Sociālā un emocionālā attīstība
## 🧠 Kognitīvā attīstība un mācīšanās
## 🎨 Radošā darbība
## ⚡ Fiziskā aktivitāte
## 📈 Attīstības virzieni
## 💡 Ieteikumi nākamajam mēnesim

Raksti siltā, pedagoģiski precīzā latviešu valodā. Apjoms: 300-500 vārdi.`
  return { system, user }
}

export function getTalentTrendsPrompt(child: Child, observations: Observation[]) {
  const system = BASE_SYSTEM + `\nŠoreiz tu analizē bērna talantu tendences un stiprās puses.`
  const user = `${buildChildContext(child, observations)}

Analizē šī bērna talantus un attīstības tendences.

Strukturē šādi:
## 🌟 Dominējošie talanti
## 📊 Talantu klāsteri un savstarpējās sakarības
## 🔍 Slēptās stiprās puses
## 📈 Attīstības tendence laikā
## 💎 Unikālās īpašības
## 🎯 Ieteikumi talanta attīstīšanai

Raksti analītiski, bet pieejami pedagogam. Apjoms: 250-400 vārdi.`
  return { system, user }
}

export function getRecommendationsPrompt(child: Child, observations: Observation[]) {
  const system = BASE_SYSTEM + `\nŠoreiz tu sagatavo individuālos ieteikumus dažādiem speciālistiem.`
  const user = `${buildChildContext(child, observations)}

Sagatavo personalizētus ieteikumus šim bērnam dažādiem speciālistiem.

## 👩‍🏫 Pedagogam
(3-5 konkrēti ieteikumi ikdienas darbam grupā)

## 👨‍👩‍👧 Vecākiem
(3-4 ieteikumi mājās, saskaņā ar bērna attīstību)

## 🗣️ Logopēdam
(ja ir valodas attīstības novērojumi, citādi norādi, ka logopēda iesaiste nav indicēta)

## 🏃 Sporta pedagogam
(fiziskās attīstības ieteikumi)

## 🎯 Nākamā soļa aktivitātes
(5 konkrētas aktivitātes bērna attīstībai)

Katrs ieteikums ir praktisks un realizējams. Apjoms: 300-450 vārdi.`
  return { system, user }
}

export function getAssessmentPrompt(child: Child, observations: Observation[]) {
  const system = BASE_SYSTEM + `\nŠoreiz tu sagatavo profesionālu pedagoģisko atzinumu.`
  const user = `${buildChildContext(child, observations)}

Sagatavo profesionālu pirmsskolas pedagoģisko atzinumu šim bērnam.

## 📋 Vispārīgs attīstības raksturojums
## 🧠 Kognitīvā un intelektuālā attīstība
## 💬 Valodas un komunikācijas attīstība
## 💚 Emocionālais profils
## 👥 Sociālā attīstība un saskarsmes stils
## 🎨 Radošums un iztēle
## ⚡ Fiziskā attīstība
## 🎓 Skolas gatavības rādītāji
## ⚠️ Attīstības jomas, kam veltāma uzmanība
## 📝 Rekomendācijas

Atzinums ir profesionāls, balstīts uz faktiem, Latvijas izglītības standartiem atbilstošs.
Pievienot brīdinājumu, ja datu nepietiek pilnīgam atzinumam. Apjoms: 400-600 vārdi.`
  return { system, user }
}

export function getGroupReportPrompt(
  groupName: string,
  children: Child[],
  observations: Observation[]
) {
  const system = BASE_SYSTEM + `\nŠoreiz tu sagatavo grupas analītikas atskaiti vadībai.`

  const categoryStats: Record<string, number> = {}
  observations.forEach((o) => {
    categoryStats[o.category] = (categoryStats[o.category] || 0) + 1
  })

  const user = `GRUPA: ${groupName}
Bērnu skaits: ${children.length}
Kopējie novērojumi: ${observations.length}
Kategoriju sadalījums: ${JSON.stringify(categoryStats, null, 2)}

Sagatavo grupu vadības atskaiti ar šādu struktūru:

## 📊 Grupas kopsavilkums
## 🌟 Dominējošās stiprās puses grupā
## ⚠️ Attīstības riska signāli
## 📈 Novērojumu tendences
## 🎯 Ieteikumi vadībai
## 📋 Pedagoģiskās aktivitātes ieteikumi grupai

Raksti objektīvi un profesionāli. Apjoms: 300-500 vārdi.`
  return { system, user }
}

export function getAICleanupPrompt(rawText: string) {
  const system = `Tu esi redaktors, kas uzlabo balss ieraksta tekstu latviešu valodā pedagoģiskam novērojumam.
Saglabā oriģinālo nozīmi. Izlabo gramatikas kļūdas. Noformē kā pedagoģisku novērojumu. Max 200 vārdi.`
  const user = `Lūdzu uzlabo šo balss ieraksta tekstu:\n"${rawText}"`
  return { system, user }
}
