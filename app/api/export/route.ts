import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { content, title, format } = await request.json()

  try {
    if (format === "pdf") {
      // Dynamic import to avoid SSR issues
      const { default: jsPDF } = await import("jspdf")
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })

      const pageWidth = doc.internal.pageSize.getWidth()
      const margin = 20
      const maxWidth = pageWidth - margin * 2
      let y = margin

      // Title
      doc.setFontSize(18)
      doc.setTextColor(124, 106, 247)
      doc.text(title, margin, y)
      y += 10

      // Subtitle
      doc.setFontSize(10)
      doc.setTextColor(156, 139, 126)
      doc.text(`Ģenerēts: ${new Date().toLocaleDateString("lv-LV")} | Bērns.AI`, margin, y)
      y += 8

      // Line
      doc.setDrawColor(232, 221, 213)
      doc.line(margin, y, pageWidth - margin, y)
      y += 8

      // Content
      doc.setFontSize(11)
      doc.setTextColor(61, 44, 30)

      // Clean markdown
      const cleanText = content
        .replace(/^## /gm, "")
        .replace(/^### /gm, "")
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .replace(/^- /gm, "• ")

      const lines = doc.splitTextToSize(cleanText, maxWidth)
      lines.forEach((line: string) => {
        if (y > 270) {
          doc.addPage()
          y = margin
        }
        if (line.trim() === "" || /^(📋|🌟|💡|📝|📊|💬|🧠|⚡|🎨|👩|👨|🏃|🎯|✦)/.test(line)) {
          y += 2
        }
        doc.text(line, margin, y)
        y += 5.5
      })

      const pdfBytes = doc.output("arraybuffer")
      return new NextResponse(pdfBytes, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${title}.pdf"`,
        },
      })
    }

    if (format === "word") {
      const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = await import("docx")

      const paragraphs: InstanceType<typeof Paragraph>[] = []

      // Title
      paragraphs.push(
        new Paragraph({
          text: title,
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
        })
      )

      // Date
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `Ģenerēts: ${new Date().toLocaleDateString("lv-LV")} | Bērns.AI`,
              color: "9c8b7e",
              size: 18,
            }),
          ],
          alignment: AlignmentType.CENTER,
        })
      )

      paragraphs.push(new Paragraph({ text: "" }))

      // Content lines
      const lines = content.split("\n")
      lines.forEach((line: string) => {
        if (line.startsWith("## ")) {
          paragraphs.push(
            new Paragraph({
              text: line.replace("## ", ""),
              heading: HeadingLevel.HEADING_2,
            })
          )
        } else if (line.startsWith("### ")) {
          paragraphs.push(
            new Paragraph({
              text: line.replace("### ", ""),
              heading: HeadingLevel.HEADING_3,
            })
          )
        } else if (line.startsWith("- ") || line.startsWith("• ")) {
          paragraphs.push(
            new Paragraph({
              text: line.replace(/^[-•] /, ""),
              bullet: { level: 0 },
            })
          )
        } else if (line.trim()) {
          const boldParts = line.split(/\*\*(.*?)\*\*/)
          const runs = boldParts.map((part, i) =>
            new TextRun({ text: part, bold: i % 2 === 1 })
          )
          paragraphs.push(new Paragraph({ children: runs }))
        } else {
          paragraphs.push(new Paragraph({ text: "" }))
        }
      })

      const doc = new Document({
        sections: [{ properties: {}, children: paragraphs }],
      })

      const buffer = await Packer.toBuffer(doc)
      return new NextResponse(buffer as unknown as BodyInit, {
        headers: {
          "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "Content-Disposition": `attachment; filename="${title}.docx"`,
        },
      })
    }

    return NextResponse.json({ error: "Unknown format" }, { status: 400 })
  } catch (err) {
    console.error("Export error:", err)
    return NextResponse.json({ error: "Export failed" }, { status: 500 })
  }
}
