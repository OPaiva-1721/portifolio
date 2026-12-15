// Carimbo (hanko) com パイヴァ. Leitura japonesa vertical: coluna da direita
// primeiro (パ, イ), depois a da esquerda (ヴ, ァ) — por isso a ordem na grade.
// O fundo (papel) fica no span de fora; só a tinta leva a máscara de falha.
export default function Seal({ label, className = '', decorative = false }) {
  const a11y = decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label };
  return (
    <span className={`seal ${className}`} {...a11y}>
      <span className="seal-ink" aria-hidden="true">
        <span>ヴ</span>
        <span>パ</span>
        <span>ァ</span>
        <span>イ</span>
      </span>
    </span>
  );
}
