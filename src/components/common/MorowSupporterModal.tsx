import { memo, useEffect, useMemo, useState } from '../../lib/teact/teact';
import { getActions, getGlobal } from '../../global';

import type { ApiUser } from '../../api/types';
import type { IconName } from '../../types/icons';

import { getUserFullName } from '../../global/helpers';
import {
  closeMorowSupporterModal,
  formatMorowBadgeNumber,
  getMorowCrownPalette,
  MOROW_DEV_BADGE_EMOJI_ID,
  MOROW_DEV_USERNAME,
  MOROW_OFFICIAL_CHANNEL,
  type MorowSupporterModalMode,
  subscribeMorowSupporterModal,
  useMorowBadge,
} from '../../morow/badges';
import { MOROW_GITHUB_URL } from '../../morow/constants';
import buildClassName from '../../util/buildClassName';

import useLang from '../../hooks/useLang';
import useLastCallback from '../../hooks/useLastCallback';
import useMorowLang from '../../hooks/useMorowLang';

import Button from '../ui/Button';
import Modal from '../ui/Modal';
import CustomEmoji from './CustomEmoji';
import Icon from './icons/Icon';
import { MorowCrown3D, MorowStarParticles } from './MorowCrown3D';

type ModalProps = {
  isOpen: boolean;
  mode?: MorowSupporterModalMode;
  peerTitle?: string;
  targetUserId?: string;
  currentUserId?: string;
  targetUser?: ApiUser;
  onClose: NoneToVoidFunction;
};

type FeatureRowProps = {
  icon: IconName;
  title: string;
  subtitle: string;
  onClick?: NoneToVoidFunction;
};

function formatDateRu(unixSec: number): string {
  const d = new Date(unixSec * 1000);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}.${mm}.${yyyy}`;
}

const FeatureRow = memo(({
  icon,
  title,
  subtitle,
  onClick,
}: FeatureRowProps) => {
  return (
    <div
      className={buildClassName('morow-supporter-feature', onClick && 'is-clickable')}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
    >
      <div className="morow-supporter-feature__icon">
        <Icon name={icon} />
      </div>
      <div className="morow-supporter-feature__body">
        <div className="morow-supporter-feature__title">{title}</div>
        <div className="morow-supporter-feature__subtitle">{subtitle}</div>
      </div>
      {onClick && (
        <div className="morow-supporter-feature__arrow">
          <Icon name="next" />
        </div>
      )}
    </div>
  );
});

export const MorowSupporterModal = memo(({
  isOpen,
  mode = 'supporter',
  peerTitle,
  targetUserId,
  currentUserId,
  targetUser,
  onClose,
}: ModalProps) => {
  const { openChatByUsername, openUrl } = getActions();
  const lang = useLang();
  const t = useMorowLang();

  const [flipTrigger, setFlipTrigger] = useState(0);

  const isSelf = !targetUserId || targetUserId === currentUserId;
  const resolvedUserId = isSelf ? currentUserId : targetUserId;
  const record = useMorowBadge(resolvedUserId);
  const selfRecord = useMorowBadge(currentUserId);
  const selfHasBadge = Boolean(selfRecord);

  const palette = useMemo(() => {
    void isOpen;
    return getMorowCrownPalette();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setFlipTrigger(0);
    }
  }, [isOpen]);

  const handleOpenDev = useLastCallback(() => {
    onClose();
    openChatByUsername({ username: MOROW_DEV_USERNAME });
  });

  const handleOpenChannel = useLastCallback(() => {
    onClose();
    openChatByUsername({ username: MOROW_OFFICIAL_CHANNEL });
  });

  const handleOpenGithub = useLastCallback(() => {
    onClose();
    openUrl({ url: MOROW_GITHUB_URL });
  });

  const handleFlip = useLastCallback(() => {
    setFlipTrigger((prev) => prev + 1);
  });

  const targetName = targetUser ? getUserFullName(lang, targetUser) || targetUser.firstName || '' : '';

  if (mode === 'developer' || mode === 'channel') {
    const isChannel = mode === 'channel';
    const displayName = peerTitle || targetName || (isChannel ? `@${MOROW_OFFICIAL_CHANNEL}` : `@${MOROW_DEV_USERNAME}`);
    const devTitle = isChannel
      ? t('devBadgeChannelTitle', { name: displayName })
      : t('devBadgeTitle', { name: displayName });
    const devSubtitle = isChannel ? t('devBadgeChannelSubtitle') : t('devBadgeSubtitle');

    return (
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        className="morow-supporter-modal"
        dialogClassName="morow-supporter-modal__dialog"
        contentClassName="morow-supporter-modal__content custom-scroll"
        hasAbsoluteCloseButton
        absoluteCloseButtonColor="translucent"
        isSlim
      >
        <div className="morow-supporter-modal__hero">
          <MorowStarParticles variant="accent" count={56} className="morow-supporter-modal__particles" />
          <div className="morow-supporter-modal__badge" style={`color:${palette.accentHex};`}>
            <CustomEmoji documentId={MOROW_DEV_BADGE_EMOJI_ID} size={130} />
          </div>
        </div>

        <div className="morow-supporter-modal__title">{devTitle}</div>
        <div className="morow-supporter-modal__subtitle">{devSubtitle}</div>

        <div className="morow-supporter-modal__features">
          {isChannel ? (
            <>
              <FeatureRow
                icon="star"
                title={t('devBadgeOfficialTitle')}
                subtitle={t('devBadgeOfficialDesc')}
              />
              <FeatureRow
                icon="user"
                title={t('devBadgeDevRowTitle')}
                subtitle={t('devBadgeDevRowDesc')}
                onClick={handleOpenDev}
              />
            </>
          ) : (
            <>
              <FeatureRow
                icon="star"
                title={t('devBadgeCreatorTitle')}
                subtitle={t('devBadgeCreatorDesc')}
              />
              <FeatureRow
                icon="channel"
                title={t('devBadgeUpdatesTitle')}
                subtitle={t('devBadgeUpdatesDesc')}
                onClick={handleOpenChannel}
              />
            </>
          )}
          <FeatureRow
            icon="channel"
            title={t('devBadgeSourceTitle')}
            subtitle="github.com/morowSource/morowGram"
            onClick={handleOpenGithub}
          />
        </div>

        <div className="morow-supporter-modal__bottom">
          <Button
            className="morow-supporter-modal__primary-btn"
            pill
            fluid
            onClick={onClose}
          >
            {t('supporterBtnGotIt')}
          </Button>
        </div>
      </Modal>
    );
  }

  const numberText = record ? formatMorowBadgeNumber(record.number) : undefined;

  let titleNode: React.ReactNode;
  if (isSelf && record) {
    titleNode = t('supporterTitleSelfActive');
  } else if (isSelf) {
    titleNode = t('supporterTitleSelf');
  } else {
    const template = t('supporterTitleOther', { name: '{NAME}' });
    const [before, after] = template.split('{NAME}');
    titleNode = (
      <>
        {before}
        <span className="morow-supporter-modal__name" style={`color:${palette.accentHex};`}>{targetName}</span>
        {after}
      </>
    );
  }

  let subtitleText: string;
  if (isSelf && record) {
    const expiry = formatDateRu(record.expiresAt);
    const days = Math.floor(Math.max(0, record.expiresAt - Math.floor(Date.now() / 1000)) / 86400) + 1;
    subtitleText = t('supporterSubtitleSelfActive', { date: expiry, days });
  } else {
    subtitleText = t('supporterSubtitleDefault');
  }

  const captionText = record?.customText
    ? record.customText.replace(/\{name\}/g, targetName)
    : undefined;

  const showHowToGet = !selfHasBadge || (isSelf && !record);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      className="morow-supporter-modal"
      dialogClassName="morow-supporter-modal__dialog"
      contentClassName="morow-supporter-modal__content custom-scroll"
      hasAbsoluteCloseButton
      absoluteCloseButtonColor="translucent"
      isSlim
    >
      <div className="morow-supporter-modal__hero">
        <MorowStarParticles variant="accent" count={56} className="morow-supporter-modal__particles" />
        <MorowCrown3D
          size={160}
          variant="accent"
          numberText={numberText}
          flipTrigger={flipTrigger}
          interactive
          className="morow-supporter-modal__crown"
        />
      </div>

      {numberText && (
        <div className="morow-supporter-modal__pill-wrap">
          <button
            type="button"
            className="morow-supporter-modal__pill"
            style={`background:linear-gradient(90deg,${palette.color1},${palette.color2});color:${palette.pillTextColor};`}
            onClick={handleFlip}
          >
            {t('supporterCrownPill', { number: numberText })}
          </button>
        </div>
      )}

      <div className="morow-supporter-modal__title">{titleNode}</div>

      {captionText && (
        <div className="morow-supporter-modal__caption-wrap">
          <div className="morow-supporter-modal__caption">{captionText}</div>
        </div>
      )}

      <div className="morow-supporter-modal__subtitle">{subtitleText}</div>

      <div className="morow-supporter-modal__features">
        <FeatureRow
          icon="star"
          title={t('supporterFeatureCrownTitle')}
          subtitle={t('supporterFeatureCrownDesc')}
        />
        <FeatureRow
          icon="channel"
          title={t('supporterFeatureBetaTitle')}
          subtitle={t('supporterFeatureBetaDesc')}
        />
        <FeatureRow
          icon="calendar"
          title={t('supporterFeatureNumberTitle')}
          subtitle={t('supporterFeatureNumberDesc')}
        />
        <FeatureRow
          icon="user"
          title={t('supporterFeatureSupportTitle')}
          subtitle={t('supporterFeatureSupportDesc')}
          onClick={handleOpenDev}
        />

        {showHowToGet && (
          <>
            <div className="morow-supporter-modal__section-header">
              {t('supporterHowToGet')}
            </div>
            <FeatureRow
              icon="card"
              title={t('supporterPriceTitle')}
              subtitle={t('supporterPriceDesc')}
            />
            <FeatureRow
              icon="user"
              title={t('supporterWriteDevTitle')}
              subtitle={t('supporterWriteDevDesc')}
              onClick={handleOpenDev}
            />
          </>
        )}
      </div>

      <div className="morow-supporter-modal__bottom">
        {showHowToGet ? (
          <Button
            className="morow-supporter-modal__primary-btn"
            pill
            fluid
            onClick={handleOpenDev}
          >
            {t('supporterBtnSupport')}
          </Button>
        ) : (
          <>
            <Button
              className="morow-supporter-modal__primary-btn"
              pill
              fluid
              onClick={onClose}
            >
              {t('supporterBtnGotIt')}
            </Button>
            <Button
              className="morow-supporter-modal__secondary-btn"
              isText
              fluid
              onClick={handleOpenDev}
            >
              {t('supporterWriteDevTitle')}
            </Button>
          </>
        )}
      </div>
    </Modal>
  );
});

export const MorowSupporterModalHost = memo(() => {
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    userId?: string;
    mode?: MorowSupporterModalMode;
    peerTitle?: string;
  }>({ isOpen: false });

  useEffect(() => {
    return subscribeMorowSupporterModal((event) => {
      setModalState({
        isOpen: event.isOpen,
        userId: event.userId,
        mode: event.mode,
        peerTitle: event.peerTitle,
      });
    });
  }, []);

  const handleClose = useLastCallback(() => {
    closeMorowSupporterModal();
  });

  const global = getGlobal();
  const currentUserId = global.currentUserId;
  const resolvedId = modalState.userId || currentUserId;
  const targetUser = resolvedId ? global.users.byId[resolvedId] : undefined;

  return (
    <MorowSupporterModal
      isOpen={modalState.isOpen}
      mode={modalState.mode}
      peerTitle={modalState.peerTitle}
      targetUserId={modalState.userId}
      currentUserId={currentUserId}
      targetUser={targetUser}
      onClose={handleClose}
    />
  );
});
