/**
 * 4 cantoneiras de viewfinder sobre um quadro (estilos em styles/animations.css).
 * O pai precisa de position: relative. Fecham no :hover / :focus-visible do
 * link ancestral ou com [data-in-focus="true"] (foco por scroll no mobile).
 */
export default function FrameCorners() {
  return (
    <span className="frame-corners" aria-hidden="true">
      <span className="frame-corner frame-corner--tl" />
      <span className="frame-corner frame-corner--tr" />
      <span className="frame-corner frame-corner--bl" />
      <span className="frame-corner frame-corner--br" />
    </span>
  );
}
