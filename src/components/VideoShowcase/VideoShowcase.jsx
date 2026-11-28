import DeviceFrame from '../DeviceFrame/DeviceFrame.jsx';
import VimeoPlayer from '../VimeoPlayer/VimeoPlayer.jsx';
import useMediaQuery from '../../hooks/useMediaQuery.js';

const MOBILE_QUERY = '(max-width: 1023px)';

/** Aparelho padrão para cada formato, quando o vídeo não define um. */
const DEFAULT_DEVICE = { vertical: 'phone', horizontal: 'laptop' };

/**
 * Vídeo do Vimeo dentro de um mockup de aparelho.
 *
 * `video` (ver data/projects.js):
 *   vimeoId / vimeoIdMobile   — versão de desktop e de celular (< 1024px)
 *   format / formatMobile     — 'horizontal' (16:9) | 'vertical' (9:16)
 *   device / deviceMobile     — 'phone' | 'tablet' | 'laptop' | 'desktop' | 'none'
 *                               (omitido: vertical → phone, horizontal → laptop)
 *   title, poster
 * `preview`: prévia silenciosa em loop (5s iniciais + 5s finais), ver VimeoPlayer.
 */
export default function VideoShowcase({ video, preview = false, className = '' }) {
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const mobile = isMobile && Boolean(video.vimeoIdMobile);

  const vimeoId = mobile ? video.vimeoIdMobile : video.vimeoId || video.vimeoIdMobile;
  const format = (mobile ? video.formatMobile : video.format) ?? 'horizontal';
  const device = (mobile ? video.deviceMobile : video.device) ?? DEFAULT_DEVICE[format];

  return (
    <DeviceFrame device={device} format={format} className={className}>
      {/* key: trocar de versão (girar/redimensionar) remonta o player limpo */}
      <VimeoPlayer key={vimeoId} vimeoId={vimeoId} title={video.title} poster={video.poster} preview={preview} />
    </DeviceFrame>
  );
}
