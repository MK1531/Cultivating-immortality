import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeftRight, Copy, Check, X } from 'lucide-react';
import { Lang, tr } from '../i18n';

interface BackupModalProps {
  lang: Lang;
  exportCode: string;
  importCode: string;
  backupCopied: boolean;
  backupMsg?: { text: string; ok: boolean } | null;
  onImportCodeChange: (val: string) => void;
  onCopy: () => void;
  onImport: () => void;
  onClose: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({
  lang,
  exportCode,
  importCode,
  backupCopied,
  backupMsg,
  onImportCodeChange,
  onCopy,
  onImport,
  onClose,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, y: 12, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-[#0a0a14] border border-cyan-400/25 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.07] bg-white/[0.02]">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-cyan-300" />
            <h3 className="text-sm font-semibold tracking-wider text-zinc-100">
              {tr(lang, '存档导入 / 导出', 'Export / Import Save')}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06] transition"
            aria-label={tr(lang, '关闭', 'Close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-300">
                {tr(lang, '当前存档码', 'Current Save Code')}
              </span>
              <button
                onClick={onCopy}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border border-cyan-400/25 text-[11px] font-semibold transition"
              >
                {backupCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {backupCopied ? tr(lang, '已复制', 'Copied') : tr(lang, '复制', 'Copy')}
              </button>
            </div>
            <textarea
              readOnly
              value={exportCode}
              rows={3}
              className="w-full rounded-xl bg-black/40 border border-white/[0.08] p-2.5 text-[11px] font-mono text-zinc-300 resize-none focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-300 block">
              {tr(lang, '粘贴存档码恢复进度', 'Paste Save Code to Restore')}
            </label>
            <textarea
              value={importCode}
              onChange={e => onImportCodeChange(e.target.value)}
              rows={3}
              placeholder={tr(lang, '在此粘贴导出的 Base64 存档码…', 'Paste exported Base64 save code here…')}
              className="w-full rounded-xl bg-black/40 border border-white/[0.08] focus:border-cyan-400/40 p-2.5 text-[11px] font-mono text-zinc-200 placeholder:text-zinc-600 resize-none focus:outline-none"
            />
            <button
              onClick={onImport}
              disabled={!importCode.trim()}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold tracking-wider transition"
            >
              {tr(lang, '导入并覆盖存档', 'Import & Restore Save')}
            </button>
            {backupMsg && (
              <p className={`text-xs text-center pt-1 ${backupMsg.ok ? 'text-emerald-300' : 'text-rose-400'}`}>
                {backupMsg.text}
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
