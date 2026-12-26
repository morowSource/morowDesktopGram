import { memo, useMemo } from '../../../../lib/teact/teact';
import { withGlobal } from '../../../../global';

import {
  formatMorowBadgeNumber,
  getMorowCrownPalette,
  openMorowSupporterModal,
  useMorowBadge,
} from '../../../../morow/badges';

import useLastCallback from '../../../../hooks/useLastCallback';
import useMorowLang from '../../../../hooks/useMorowLang';

import { MorowCrown3D, MorowStarParticles } from '../../../common/MorowCrown3D';

type StateProps = {
  currentUserId?: string;
};

const MorowSupportBanner = ({ currentUserId }: StateProps) => {
  const t = useMorowLang();
  const record = useMorowBadge(currentUserId);
  const palette = useMemo(() => getMorowCrownPalette(), []);

  const handleOpen = useLastCallback(() => {
    openMorowSupporterModal(currentUserId);
  });

  const numberText = record ? formatMorowBadgeNumber(record.number) : undefined;
  const background = `linear-gradient(135deg, ${palette.color3}, ${palette.color1}, ${palette.color2})`;

  return (
    <div
      className="morow-support-banner"
      style={`background:${background};`}
      role="button"
      tabIndex={0}
      onClick={handleOpen}
    >
      <MorowStarParticles variant="white" count={42} className="morow-support-banner__particles" />

      <div className="morow-support-banner__content">
        <div className="morow-support-banner__title">
          {record ? t('supporterBannerActiveTitle') : t('supporterBannerTitle')}
        </div>
        <div className="morow-support-banner__subtitle">
          {record
            ? t('supporterBannerActiveDesc', { number: formatMorowBadgeNumber(record.number) })
            : t('supporterBannerDesc')}
        </div>
        <button
          type="button"
          className="morow-support-banner__button"
          style={`color:${palette.accentHex};`}
          onClick={(e) => {
            e.stopPropagation();
            handleOpen();
          }}
        >
          <span className="morow-support-banner__button-label">
            {record ? t('supporterBannerOpen') : t('supporterBannerSupport')}
          </span>
          <span className="morow-support-banner__flicker" aria-hidden />
        </button>
      </div>

      <div className="morow-support-banner__crown">
        <MorowCrown3D
          size={132}
          variant="white"
          numberText={numberText}
        />
      </div>
    </div>
  );
};

export default memo(withGlobal(
  (global): Complete<StateProps> => ({
    currentUserId: global.currentUserId,
  }),
)(MorowSupportBanner));
