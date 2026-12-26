import { memo, useLayoutEffect, useMemo } from '../../lib/teact/teact';

import { getMorowCrownPalette } from '../../morow/badges';
import { applyMorowSettings } from '../../morow/dom';
import { createDefaultMorowSettings } from '../../morow/settings';
import { getMorowAndroidPreset } from '../../morow/themes';

import Icon from '../common/icons/Icon';
import { MorowCrown3D, MorowStarParticles } from '../common/MorowCrown3D';

type PreviewChat = {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  avatarBg: string;
  initials: string;
  unread?: number;
  isSelected?: boolean;
  badge?: 'dev' | 'crown';
};

type PreviewMessage = {
  id: string;
  own?: boolean;
  sender?: string;
  text: string;
  time: string;
};

const PREVIEW_CHATS: PreviewChat[] = [
  {
    id: '1',
    title: 'morowGram',
    subtitle: 'Релиз: перенесены все 9 тем, Glass Engine и 3D-корона 👑',
    time: '23:08',
    avatarBg: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
    initials: 'MG',
    isSelected: true,
    badge: 'dev',
  },
  {
    id: '2',
    title: 'th3red',
    subtitle: 'Готово! Запускаю сборку и скриншоты в GitHub Actions',
    time: '23:06',
    avatarBg: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
    initials: 'TR',
    unread: 2,
    badge: 'dev',
  },
  {
    id: '3',
    title: 'Alexey Morow',
    subtitle: 'Вы: Проверь гравировку #1 на обратной стороне 3D-короны',
    time: '22:54',
    avatarBg: 'linear-gradient(135deg, #10b981, #0ea5e9)',
    initials: 'AM',
    badge: 'crown',
  },
  {
    id: '4',
    title: 'Design Lab',
    subtitle: 'Ocean Glass + blur 18px выглядят прямо как на Android',
    time: '21:40',
    avatarBg: 'linear-gradient(135deg, #f59e0b, #ef4444)',
    initials: 'DL',
    unread: 5,
  },
  {
    id: '5',
    title: 'Beta Testers',
    subtitle: 'Кто уже обновился на новый клиент?',
    time: '19:12',
    avatarBg: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
    initials: 'BT',
  },
  {
    id: '6',
    title: 'Saved Messages',
    subtitle: 'morow_crown.binobj · 2220 faces · WebGL shader',
    time: '18:05',
    avatarBg: 'linear-gradient(135deg, #38bdf8, #0284c7)',
    initials: 'SM',
  },
];

const PREVIEW_MESSAGES: PreviewMessage[] = [
  {
    id: 'm1',
    sender: 'th3red',
    text: 'Привет! Посмотри новый порт дизайна из Android morowGram — темы, Glass Engine и систему корон.',
    time: '23:02',
  },
  {
    id: 'm2',
    own: true,
    text: 'Ого, шапка, поле ввода и баблы реально как на Android! И 3D-корона крутится с номером #1 👑',
    time: '23:04',
  },
  {
    id: 'm3',
    sender: 'th3red',
    text: 'Да, та же самая модель morow_crown.binobj и синхронизация с @mg_badges_bot.',
    time: '23:05',
  },
  {
    id: 'm4',
    own: true,
    text: 'Отлично, собираем релиз на Windows/Linux и сохраняем скриншоты прямо в GitHub Releases.',
    time: '23:08',
  },
];

function CrownSvgIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M3 18L2 7l5.5 4.5L12 5l4.5 6.5L22 7l-1 11H3zm1 2h16v2H4v-2z" />
    </svg>
  );
}

function DevBadgeSvgIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2l2.6 2.2 3.4-.3 1.2 3.2 2.9 1.8-.9 3.3.9 3.3-2.9 1.8-1.2 3.2-3.4-.3L12 22l-2.6-2.2-3.4.3-1.2-3.2-2.9-1.8.9-3.3-.9-3.3 2.9-1.8 1.2-3.2 3.4.3L12 2zm-1.1 13.6l5.3-5.3-1.4-1.4-3.9 3.9-1.8-1.8-1.4 1.4 3.2 3.2z" />
    </svg>
  );
}

const MorowPreviewShowcase = () => {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const themeId = params.get('theme') || 'morow_dark';
  const view = params.get('view') === 'settings' ? 'settings' : 'chat';
  const modal = params.get('modal') || 'none';

  const preset = useMemo(() => getMorowAndroidPreset(themeId), [themeId]);
  const isDark = preset ? Boolean(preset.isDark) : true;

  useLayoutEffect(() => {
    const settings = {
      ...createDefaultMorowSettings(),
      themeId,
      glassEnabled: true,
      glassBlurRadius: 18,
      glassTintAlpha: 72,
      glassBorderAlpha: 22,
      avatarCornerPercent: 50,
      bubbleCornerRadius: preset?.bubbleCornerRadius ?? 16,
      sectionCornerRadius: 16,
    };
    document.documentElement.classList.toggle('theme-dark', isDark);
    document.body.classList.add('initial');
    applyMorowSettings(settings);
  }, [isDark, preset, themeId]);

  const palette = useMemo(() => {
    void themeId;
    return getMorowCrownPalette();
  }, [themeId]);

  const bannerBg = `linear-gradient(135deg, ${palette.color3}, ${palette.color1}, ${palette.color2})`;
  const pillStyle = `background:linear-gradient(90deg,${palette.color1},${palette.color2});color:${palette.pillTextColor};`;

  return (
    <div className="morow-preview-root">
      <aside id="LeftColumn" className="morow-preview-left">
        <div className="left-header morow-preview-left__header">
          <div className="morow-preview-account">
            <div className="Avatar morow-preview-avatar morow-preview-avatar--sm" style="background:linear-gradient(135deg,#10b981,#0ea5e9);">
              AM
            </div>
            <div className="morow-preview-account__text">
              <div className="morow-preview-account__name">
                <span>Alexey Morow</span>
                <span className="morow-preview-badge" style={`color:${palette.accentHex};`}>
                  <CrownSvgIcon size={15} />
                </span>
              </div>
              <div className="morow-preview-account__handle">@morow_tester · #1</div>
            </div>
          </div>
          <span className="morow-chip">TEST</span>
        </div>

        {view === 'settings' ? (
          <div className="settings-content custom-scroll morow-preview-settings">
            <div className="morow-banner">
              <img className="morow-banner__logo" src="./morow-icons/morow.svg" alt="" draggable={false} />
              <div className="morow-banner__title">morowGram</div>
              <div className="morow-banner__subtitle">Твой Telegram, по-своему</div>
            </div>

            <div className="morow-support-banner" style={`background:${bannerBg};`}>
              <MorowStarParticles variant="white" count={42} className="morow-support-banner__particles" />
              <div className="morow-support-banner__content">
                <div className="morow-support-banner__title">Вы поддерживаете morowGram</div>
                <div className="morow-support-banner__subtitle">Корона #1 · 3D-значок и бета-доступ</div>
                <button
                  type="button"
                  className="morow-support-banner__button"
                  style={`color:${palette.accentHex};`}
                >
                  <span className="morow-support-banner__button-label">Открыть</span>
                  <span className="morow-support-banner__flicker" aria-hidden />
                </button>
              </div>
              <div className="morow-support-banner__crown">
                <MorowCrown3D size={132} variant="white" numberText="#1" />
              </div>
            </div>

            <div className="morow-preview-island">
              <div className="morow-preview-island__title">Стекло и геометрия</div>
              <div className="morow-slider-row">
                <div className="morow-slider-row__header">
                  <span className="morow-slider-row__label">Радиус размытия стекла</span>
                  <span className="morow-slider-row__value">18 px</span>
                </div>
                <input type="range" className="morow-slider-row__input" min={0} max={40} value={18} readOnly />
              </div>
              <div className="morow-slider-row">
                <div className="morow-slider-row__header">
                  <span className="morow-slider-row__label">Плотность подложки стекла</span>
                  <span className="morow-slider-row__value">72%</span>
                </div>
                <input type="range" className="morow-slider-row__input" min={15} max={98} value={72} readOnly />
              </div>
              <div className="morow-slider-row">
                <div className="morow-slider-row__header">
                  <span className="morow-slider-row__label">Радиус баблов сообщений</span>
                  <span className="morow-slider-row__value">{preset?.bubbleCornerRadius ?? 16} px</span>
                </div>
                <input
                  type="range"
                  className="morow-slider-row__input"
                  min={6}
                  max={26}
                  value={preset?.bubbleCornerRadius ?? 16}
                  readOnly
                />
              </div>
              <div className="morow-slider-row">
                <div className="morow-slider-row__header">
                  <span className="morow-slider-row__label">Тема</span>
                  <span className="morow-slider-row__value">{preset?.nameRu || preset?.name || themeId}</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="morow-preview-chatlist">
            {PREVIEW_CHATS.map((chat) => (
              <div
                key={chat.id}
                className={`morow-preview-chat${chat.isSelected ? ' is-selected' : ''}`}
              >
                <div className="Avatar morow-preview-avatar" style={`background:${chat.avatarBg};`}>
                  {chat.initials}
                </div>
                <div className="morow-preview-chat__body">
                  <div className="morow-preview-chat__top">
                    <span className="morow-preview-chat__title">
                      {chat.title}
                      {chat.badge === 'dev' && (
                        <span className="morow-preview-badge" style={`color:${palette.accentHex};`}>
                          <DevBadgeSvgIcon size={15} />
                        </span>
                      )}
                      {chat.badge === 'crown' && (
                        <span className="morow-preview-badge" style={`color:${palette.accentHex};`}>
                          <CrownSvgIcon size={15} />
                        </span>
                      )}
                    </span>
                    <span className="morow-preview-chat__time">{chat.time}</span>
                  </div>
                  <div className="morow-preview-chat__bottom">
                    <span className="morow-preview-chat__subtitle">{chat.subtitle}</span>
                    {chat.unread && (
                      <span className="morow-preview-unread" style={`background:${palette.accentHex};`}>
                        {chat.unread}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </aside>

      <main id="MiddleColumn" className="morow-preview-middle">
        <div className="MiddleHeader morow-preview-header">
          <div className="morow-preview-header__info">
            <div className="Avatar morow-preview-avatar morow-preview-avatar--sm" style="background:linear-gradient(135deg,#0ea5e9,#2563eb);">
              MG
            </div>
            <div>
              <div className="morow-preview-header__title">
                <span>morowGram</span>
                <span className="morow-preview-badge" style={`color:${palette.accentHex};`}>
                  <DevBadgeSvgIcon size={16} />
                </span>
              </div>
              <div className="status morow-preview-header__status">
                Официальный канал · {preset?.nameRu || preset?.name || themeId}
              </div>
            </div>
          </div>
          <span className="morow-chip">{preset?.isAmoled ? 'AMOLED' : 'GLASS'}</span>
        </div>

        <div className="morow-preview-messages">
          {PREVIEW_MESSAGES.map((msg) => (
            <div key={msg.id} className={`Message morow-preview-msg${msg.own ? ' own' : ''}`}>
              <div className="message-content morow-preview-bubble">
                {msg.sender && (
                  <div className="morow-preview-bubble__sender" style={`color:${palette.accentHex};`}>
                    {msg.sender}
                  </div>
                )}
                <div className="morow-preview-bubble__text">{msg.text}</div>
                <div className="morow-preview-bubble__time">{msg.time}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="middle-column-footer morow-preview-footer">
          <div className="composer-wrapper morow-preview-composer">
            <Icon name="smile" />
            <span className="morow-preview-composer__placeholder">Написать сообщение…</span>
            <Icon name="send" />
          </div>
        </div>
      </main>

      {(modal === 'supporter' || modal === 'developer') && (
        <div className="morow-preview-backdrop">
          <div className="Modal morow-supporter-modal">
            <div className="modal-dialog morow-supporter-modal__dialog morow-preview-modal-dialog">
              <div className="morow-supporter-modal__content">
                <div className="morow-supporter-modal__hero">
                  <MorowStarParticles variant="accent" count={56} className="morow-supporter-modal__particles" />
                  {modal === 'supporter' ? (
                    <MorowCrown3D
                      size={160}
                      variant="accent"
                      numberText="#1"
                      interactive
                      className="morow-supporter-modal__crown"
                    />
                  ) : (
                    <div className="morow-supporter-modal__badge" style={`color:${palette.accentHex};`}>
                      <DevBadgeSvgIcon size={118} />
                    </div>
                  )}
                </div>

                {modal === 'supporter' && (
                  <div className="morow-supporter-modal__pill-wrap">
                    <button type="button" className="morow-supporter-modal__pill" style={pillStyle}>
                      Корона #1
                    </button>
                  </div>
                )}

                <div className="morow-supporter-modal__title">
                  {modal === 'supporter'
                    ? 'Вы поддерживаете morowGram'
                    : 'th3red — разработчик morowGram'}
                </div>

                <div className="morow-supporter-modal__subtitle">
                  {modal === 'supporter'
                    ? 'Статус активен до 25.12.2027 (осталось ~365 дн.). Нажмите на номер или покрутите корону, чтобы увидеть гравировку.'
                    : 'Создатель и главный разработчик клиента morowGram.'}
                </div>

                <div className="morow-supporter-modal__features">
                  {modal === 'supporter' ? (
                    <>
                      <div className="morow-supporter-feature">
                        <div className="morow-supporter-feature__icon"><Icon name="star" /></div>
                        <div className="morow-supporter-feature__body">
                          <div className="morow-supporter-feature__title">Уникальная корона возле имени</div>
                          <div className="morow-supporter-feature__subtitle">Адаптивная пиксельная 2D-корона в чатах, списке диалогов и профиле.</div>
                        </div>
                      </div>
                      <div className="morow-supporter-feature">
                        <div className="morow-supporter-feature__icon"><Icon name="channel" /></div>
                        <div className="morow-supporter-feature__body">
                          <div className="morow-supporter-feature__title">Бета-доступ и ранние сборки</div>
                          <div className="morow-supporter-feature__subtitle">Ранний доступ к тестовым версиям и новым функциям morowGram.</div>
                        </div>
                      </div>
                      <div className="morow-supporter-feature">
                        <div className="morow-supporter-feature__icon"><Icon name="calendar" /></div>
                        <div className="morow-supporter-feature__body">
                          <div className="morow-supporter-feature__title">Личный #номер на 3D-короне</div>
                          <div className="morow-supporter-feature__subtitle">Гравировка с обратной стороны короны. Срок статуса — 365 дней.</div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="morow-supporter-feature">
                        <div className="morow-supporter-feature__icon"><Icon name="star" /></div>
                        <div className="morow-supporter-feature__body">
                          <div className="morow-supporter-feature__title">Разработчик morowGram</div>
                          <div className="morow-supporter-feature__subtitle">Официальный значок создателя клиента morowGram.</div>
                        </div>
                      </div>
                      <div className="morow-supporter-feature">
                        <div className="morow-supporter-feature__icon"><Icon name="channel" /></div>
                        <div className="morow-supporter-feature__body">
                          <div className="morow-supporter-feature__title">Канал обновлений @morowGram</div>
                          <div className="morow-supporter-feature__subtitle">Новости, сборки и релизы клиента.</div>
                        </div>
                      </div>
                      <div className="morow-supporter-feature">
                        <div className="morow-supporter-feature__icon"><Icon name="channel" /></div>
                        <div className="morow-supporter-feature__body">
                          <div className="morow-supporter-feature__title">Исходный код</div>
                          <div className="morow-supporter-feature__subtitle">github.com/morowSource/morowGram</div>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="morow-supporter-modal__bottom">
                  <button
                    type="button"
                    className="Button primary pill fluid morow-supporter-modal__primary-btn morow-preview-cta"
                    style={`background:${palette.accentHex};color:#fff;`}
                  >
                    Понятно
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default memo(MorowPreviewShowcase);
