import { create } from 'zustand'
import type { ProcessedImage } from '../lib/image'

export interface UploadedImage extends ProcessedImage {
  id: string
}

interface UploadsState {
  images: UploadedImage[]
  add: (image: UploadedImage) => void
  remove: (id: string) => void
}

export const useUploads = create<UploadsState>((set) => ({
  images: [],
  add: (image) =>
    set((s) => ({ images: [image, ...s.images.filter((i) => i.id !== image.id)].slice(0, 8) })),
  remove: (id) => set((s) => ({ images: s.images.filter((i) => i.id !== id) })),
}))
