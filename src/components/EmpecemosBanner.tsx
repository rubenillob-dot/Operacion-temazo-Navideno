import { memo } from 'react';
import { Sparkles } from 'lucide-react';

export const EmpecemosBanner = memo(function EmpecemosBanner() {
  return (
    <div className="empecemos-banner" role="separator" aria-label="Empecemos la gala">
      <span className="empecemos-banner__line" aria-hidden="true" />
      <div className="empecemos-banner__text">
        <Sparkles size={26} className="text-gold" aria-hidden="true" />
        <span>EMPECEMOS</span>
        <Sparkles size={26} className="text-gold" aria-hidden="true" />
      </div>
      <span className="empecemos-banner__line" aria-hidden="true" />
    </div>
  );
});
