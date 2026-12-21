import React, { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { Lang, tr } from '../i18n';
import { usePWAInstall, useOnlineStatus } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  lang: Lang;
  onInstalled?: () => void;
}

export const PWAInstallMenuButton: React.FC<PWAInstallButtonProps> = ({ lang, onInstalled }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={async () => {
          const ok = await install();
          if (ok && onInstalled) onInstalled();
        }}
        className="w-full px-3.5 py-2.5 text-left text-xs text-[#2a241d] hover:bg-[#ebe2d2] flex items-center gap-2.5 cursor-pointer transition-colors"
      >
        <Download size={14} className="text-[#2e6f5e]" />
        <span>{tr(lang, '安装到本地桌面', 'Install App')}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="w-full px-3.5 py-2.5 text-left text-xs text-[#2a241d] hover:bg-[#ebe2d2] flex items-center gap-2.5 cursor-pointer transition-colors"
        >
          <Download size={14} className="text-[#2e6f5e]" />
          <span>{tr(lang, '添加到主屏幕', 'Install on iOS')}</span>
        </button>

        {showIOSGuide && (
          <div
            onClick={() => setShowIOSGuide(false)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1e1a14]/55 backdrop-blur-sm p-4"
          >
            <div
              onClick={e => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-[#f7f2e8] border border-[#c8bba3] p-5 shadow-2xl space-y-3 text-[#241f19]"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold tracking-wider">
                  {tr(lang, '在 iPhone / iPad 安装', 'Install on iPhone / iPad')}
                </h3>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 text-[#6b6052] hover:text-[#1f1c17] cursor-pointer"
                  aria-label={tr(lang, '关闭', 'Close')}
                >
                  <X size={16} />
                </button>
              </div>
              <p className="text-xs text-[#4f463b] leading-relaxed font-sans">
                {tr(
                  lang,
                  '1. 点击 Safari 底部的“分享”按钮。\n2. 向下滚动并选择“添加到主屏幕”。',
                  '1. Tap the Share button in Safari.\n2. Scroll down and select Add to Home Screen.'
                )}
              </p>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="w-full h-9 rounded-lg bg-[#a63a2a] text-[#f9f5ec] text-xs font-semibold cursor-pointer"
              >
                {tr(lang, '知道了', 'Got it')}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC<{ lang: Lang }> = ({ lang }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-16 lg:bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-[#8f6b2e] px-3 py-1.5 text-xs font-medium text-[#faf6ee] shadow-lg font-sans">
      <WifiOff size={13} />
      <span>{tr(lang, '离线模式 · 正在使用本地缓存', 'Offline Mode · Using cached data')}</span>
    </div>
  );
};
