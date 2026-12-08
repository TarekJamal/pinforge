import type { Doc, PinCopy } from '../types'
import { exportPin } from './export'
import { downloadBlob, slugify } from './utils'

export interface BatchItem {
  id: string
  doc: Doc
  copy: PinCopy
  label: string
}

function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`
}

export async function downloadVariantZip(
  items: BatchItem[],
  onProgress?: (index: number, total: number, label: string) => void,
): Promise<void> {
  if (!items.length) return
  const JSZip = (await import('jszip')).default
  const zip = new JSZip()
  const rows: string[] = ['file,title,description,hashtags']

  for (let index = 0; index < items.length; index += 1) {
    const item = items[index]
    onProgress?.(index + 1, items.length, item.label)
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
    const node = document.getElementById(`variant-export-${item.id}`)
    if (!node) continue
    const dataUrl = await exportPin(node, {
      format: 'png',
      scale: 2,
      width: item.doc.width,
      height: item.doc.height,
    })
    const base64 = dataUrl.split(',')[1] ?? ''
    const filename = `${String(index + 1).padStart(2, '0')}-${slugify(
      `${item.label}-${item.copy.title}`,
    )}.png`
    zip.file(filename, base64, { base64: true })
    rows.push(
      [
        csvCell(filename),
        csvCell(item.copy.title),
        csvCell(item.copy.description),
        csvCell(item.copy.hashtags.join(' ')),
      ].join(','),
    )
  }

  zip.file('captions.csv', `\uFEFF${rows.join('\r\n')}`)
  const blob = await zip.generateAsync({ type: 'blob' })
  downloadBlob(blob, 'pinforge-product-pins.zip')
}
