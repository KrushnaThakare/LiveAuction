import { useImageAnalysis } from '../../../hooks/useImageAnalysis';
import { resolveUrl } from '../../../utils/resolveUrl';
import s from './pro.module.css';

/** Team logo with an accent sampled from the logo itself; teams carry no colour field. */
export default function TeamCrestPro({ name, logoUrl, className = '' }) {
  const src = resolveUrl(logoUrl);
  const logo = useImageAnalysis(src);
  return (
    <span className={`${s.crest} ${className}`} style={logo.color ? { '--team': logo.color } : undefined}>
      {logo.status === 'ready'
        ? <img src={src} alt="" crossOrigin={logo.cors ? 'anonymous' : undefined} />
        : <b aria-hidden>{(name || '?').trim().charAt(0)}</b>}
    </span>
  );
}
