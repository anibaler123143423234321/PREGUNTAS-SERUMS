import Foundation
import PDFKit
import Vision
import AppKit

func clean(_ value: String) -> String {
    value
        .replacingOccurrences(of: "\0", with: "")
        .replacingOccurrences(of: "\r", with: "\n")
        .replacingOccurrences(of: "[ \t]+", with: " ", options: .regularExpression)
        .replacingOccurrences(of: "[ \t]+(?=\n)", with: "", options: .regularExpression)
        .replacingOccurrences(of: "\n{3,}", with: "\n\n", options: .regularExpression)
        .trimmingCharacters(in: .whitespacesAndNewlines)
}

func ocr(_ page: PDFPage) -> String? {
    let bounds = page.bounds(for: .mediaBox)
    let maxDimension: CGFloat = 2000
    let scale = maxDimension / max(bounds.width, bounds.height)
    let imageSize = CGSize(width: bounds.width * scale, height: bounds.height * scale)
    let thumbnail = page.thumbnail(of: imageSize, for: .mediaBox)
    guard let imageData = thumbnail.tiffRepresentation,
          let bitmap = NSBitmapImageRep(data: imageData),
          let cgImage = bitmap.cgImage else {
        fputs("No se pudo rasterizar una página para OCR.\n", stderr)
        return nil
    }

    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.usesLanguageCorrection = true
    request.recognitionLanguages = ["es-ES"]

    do {
        try VNImageRequestHandler(cgImage: cgImage).perform([request])
        let lines = (request.results ?? [])
            .sorted { $0.boundingBox.midY > $1.boundingBox.midY }
            .compactMap { $0.topCandidates(1).first?.string }
        return lines.joined(separator: "\n")
    } catch {
        fputs("OCR falló en una página: \(String(describing: error))\n", stderr)
        return nil
    }
}

let arguments = Array(CommandLine.arguments.dropFirst())
guard arguments.count >= 2 else {
    fputs("Uso: swift extract_official_pdf_text.swift salida.txt [--max-pages N] documento.pdf [documento.pdf ...]\n", stderr)
    exit(2)
}

let outputURL = URL(fileURLWithPath: arguments[0])
var maxPages: Int?
var firstInputIndex = 1
if arguments.count > 3 && arguments[1] == "--max-pages" {
    maxPages = Int(arguments[2])
    firstInputIndex = 3
}
var output = ""
var pageCount = 0
var ocrCount = 0

for input in arguments.dropFirst(firstInputIndex) {
    let pdfURL = URL(fileURLWithPath: input)
    guard let document = PDFDocument(url: pdfURL) else {
        fputs("No se pudo abrir: \(pdfURL.lastPathComponent)\n", stderr)
        continue
    }

    output += "# Fuente: \(pdfURL.lastPathComponent)\n"
    let pageLimit = min(document.pageCount, maxPages ?? document.pageCount)
    output += "# Páginas: \(pageLimit) de \(document.pageCount)\n\n"
    for index in 0..<pageLimit {
        guard let page = document.page(at: index) else { continue }
        let extracted = clean(page.string ?? "")
        let needsOCR = extracted.count < 40
        let text = needsOCR ? clean(ocr(page) ?? "") : extracted
        if needsOCR && !text.isEmpty { ocrCount += 1 }
        output += "## Página \(index + 1)\n\n"
        output += text.isEmpty ? "[Página sin texto reconocible]\n\n" : text + "\n\n"
        pageCount += 1
    }
}

try output.write(to: outputURL, atomically: true, encoding: .utf8)
fputs("Extraídas \(pageCount) páginas; OCR aplicado a \(ocrCount); salida: \(outputURL.path)\n", stderr)
