import { resolveAudienceLayoutId } from '../../utils/audienceDisplayLayouts';
import AudienceDisplayClassic from './layouts/AudienceDisplayClassic';
import AudienceDisplayArenaSpotlight from './layouts/AudienceDisplayArenaSpotlight';
import AudienceDisplayHeritagePanel from './layouts/AudienceDisplayHeritagePanel';
import AudienceDisplayNeonGrid from './layouts/AudienceDisplayNeonGrid';
import AudienceDisplayBroadcastGold from './layouts/AudienceDisplayBroadcastGold';

export default function AudienceDisplayRouter(props) {
  const layout = resolveAudienceLayoutId(props.config);

  switch (layout) {
    case 'arena-spotlight':
      return <AudienceDisplayArenaSpotlight {...props} />;
    case 'heritage-panel':
      return <AudienceDisplayHeritagePanel {...props} />;
    case 'neon-grid':
      return <AudienceDisplayNeonGrid {...props} />;
    case 'broadcast-gold':
      return <AudienceDisplayBroadcastGold {...props} />;
    default:
      return <AudienceDisplayClassic {...props} />;
  }
}