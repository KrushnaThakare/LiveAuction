import { resolveAudienceLayoutId } from '../../utils/audienceDisplayLayouts';
import AudienceDisplayClassic from './layouts/AudienceDisplayClassic';
import AudienceDisplayHeritagePanel from './layouts/AudienceDisplayHeritagePanel';
import AudienceDisplayNeonGrid from './layouts/AudienceDisplayNeonGrid';
import AudienceDisplayBroadcastGold from './layouts/AudienceDisplayBroadcastGold';
import AudienceDisplayLeaguePremier from './layouts/AudienceDisplayLeaguePremier';

export default function AudienceDisplayRouter(props) {
  const layout = resolveAudienceLayoutId(props.config);

  switch (layout) {
    case 'heritage-panel':
      return <AudienceDisplayHeritagePanel {...props} />;
    case 'neon-grid':
      return <AudienceDisplayNeonGrid {...props} />;
    case 'broadcast-gold':
      return <AudienceDisplayBroadcastGold {...props} />;
    case 'league-premier':
      return <AudienceDisplayLeaguePremier {...props} />;
    default:
      return <AudienceDisplayClassic {...props} />;
  }
}