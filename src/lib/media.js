import { supabase, BUCKET } from './supabase'

export function youtubeId(url = '') {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/)
  return m ? m[1] : null
}
export function vimeoId(url = '') {
  const m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  return m ? m[1] : null
}
export function embedUrl(url) {
  const y = youtubeId(url)
  if (y) return `https://www.youtube.com/embed/${y}?rel=0&modestbranding=1`
  const v = vimeoId(url)
  if (v) return `https://player.vimeo.com/video/${v}?title=0&byline=0&portrait=0`
  return null
}
export function guessType(url = '') {
  if (embedUrl(url)) return 'embed'
  if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(url)) return 'video'
  return 'image'
}

// Resize big photos in the browser before upload (saves storage, faster site)
async function compressImage(file, maxSize = 2400, quality = 0.85) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') return file
  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) return file
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d').drawImage(bitmap, 0, 0, w, h)
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', quality))
  if (!blob || blob.size > file.size) return file
  return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' })
}

export async function uploadFile(file, folder = 'uploads') {
  const isVideo = file.type.startsWith('video/')
  const prepared = isVideo ? file : await compressImage(file)
  if (prepared.size > 50 * 1024 * 1024) {
    throw new Error(`« ${file.name} » fait plus de 50 Mo. Compresse la vidéo ou mets-la sur YouTube et colle le lien.`)
  }
  const ext = (prepared.name.split('.').pop() || 'bin').toLowerCase()
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const { error } = await supabase.storage.from(BUCKET).upload(path, prepared, {
    cacheControl: '31536000',
    contentType: prepared.type,
  })
  if (error) throw error
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return { url: data.publicUrl, type: isVideo ? 'video' : 'image' }
}

export function slugify(s = '') {
  return s
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}
