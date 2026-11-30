import { embedUrl } from '../lib/media'

export default function Media({ url, type, alt = '', className = '', autoPlay = false, controls = false, eager = false }) {
  if (!url) return <div className={`media media--empty ${className}`} />
  const embed = embedUrl(url)
  if (embed) {
    return (
      <div className={`media media--embed ${className}`}>
        <iframe src={embed} title={alt || 'Vidéo'} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen loading="lazy" />
      </div>
    )
  }
  if (type === 'video' || /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url)) {
    return (
      <video
        className={`media ${className}`}
        src={url}
        muted={autoPlay}
        loop={autoPlay}
        autoPlay={autoPlay}
        playsInline
        controls={controls}
        preload="metadata"
      />
    )
  }
  return <img className={`media ${className}`} src={url} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
}
