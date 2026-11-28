import './DeviceFrame.css';

/** Aparelhos disponíveis (classe `device--<nome>`). */
export const DEVICES = ['phone', 'tablet', 'laptop', 'desktop', 'none'];
/** Formatos de tela (classe `device--<formato>`). */
export const FORMATS = ['vertical', 'horizontal'];

/**
 * Mockup de aparelho em volta de um vídeo.
 *
 * Todo o mockup é controlado por DUAS classes no elemento raiz:
 *   device--phone | device--tablet | device--laptop | device--desktop | device--none
 *   device--vertical (tela 9:16) | device--horizontal (tela 16:9)
 * Todas as peças (câmera/ilha, base do notebook, pé do monitor) estão sempre
 * no DOM; o CSS mostra só as do aparelho ativo — trocar a classe troca o mockup.
 */
export default function DeviceFrame({ device = 'laptop', format = 'horizontal', className = '', children }) {
  return (
    <div className={`device device--${device} device--${format} ${className}`.trim()}>
      <div className="device__body">
        <div className="device__screen">{children}</div>
        <span className="device__cam" aria-hidden="true" />
      </div>
      <span className="device__base" aria-hidden="true" />
      <span className="device__stand" aria-hidden="true" />
    </div>
  );
}
