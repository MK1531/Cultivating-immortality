import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeftRight, Copy, Check, Download, X } from 'lucide-react';
import { Lang, tr } from '../i18n';

interface BackupModalProps {
  lang: Lang;
  exportCode: string;
  importCode: string;
  backupCopied: boolean;
  backupMsg?: { text: string; ok: boolean } | null;
  lastBackupAt?: number;
  lastBackupTurn?: number;
  currentTurn?: number;
  onImportCodeChange: (val: string) => void;
  onCopy: () => void;
  onDownload?: () => void;
  onImport: () => void;
  onClose: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({
  lang,
  exportCode,
  importCode,
  backupCopied,
  backupMsg,
  lastBackupAt,
  lastBackupTurn,
  currentTurn,
  onImportCodeChange,
  onCopy,
  onDownload,
  onImport,
  onClose,
}) => {
  const turnsSinceBackup = Math.max(0, (currentTurn || 1) - (lastBackupTurn || 0));
  const backupDateStr = lastBackupAt ? new Date(lastBackupAt).toLocaleString() : null;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1812]/55 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 10, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-[#f7f2e8] border border-[#c8bba3] shadow-[0_24px_70px_rgba(30,24,16,0.28)] overflow-hidden text-[#1f1c17]"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#ddd2be] bg-[#efe7d8]">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-[#2e6f5e]" />
            <h3 className="text-sm font-bold tracking-wider text-[#1f1c17] font-serif">
              {tr(lang, '存档导入 / 导出', 'Export / Import Save')}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#695e4e] hover:text-[#1f1c17] hover:bg-[#e4dac8] transition cursor-pointer"
            aria-label={tr(lang, '关闭', 'Close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 font-sans">
          <div className={`px-3 py-2 rounded-xl border text-[11px] flex items-center justify-between gap-2 ${
            !backupDateStr || turnsSinceBackup >= 25
              ? 'bg-[#f8efe0] border-[#caa874] text-[#7f5b1d]'
              : 'bg-[#ebf3ee] border-[#b8cfc2] text-[#24614f]'
          }`}>
            <span>
              {backupDateStr
                ? tr(lang, `上次备份：${backupDateStr}`, `Last backup: ${backupDateStr}`)
                : tr(lang, '尚未导出现有存档，建议及时留存备份码。', 'No backup exported yet — save a backup code to stay safe.')}
            </span>
            <span className="tabular-nums shrink-0 font-semibold">
              {tr(lang, `距今 ${turnsSinceBackup} 回合`, `${turnsSinceBackup}t ago`)}
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#3d362c]">
                {tr(lang, '当前存档码', 'Current Save Code')}
              </span>
              <div className="flex items-center gap-1.5">
                {onDownload && (
                  <button
                    type="button"
                    onClick={onDownload}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#efe7d8] hover:bg-[#e5d9c4] text-[#574d3f] border border-[#c7b79c] text-xs font-semibold transition cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    {tr(lang, '下载备份', 'Download')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onCopy}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#e2ede6] hover:bg-[#2e6f5e] text-[#2e6f5e] hover:text-[#faf6ee] border border-[#b8cfc2] text-xs font-semibold transition cursor-pointer"
                >
                  {backupCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {backupCopied ? tr(lang, '已复制', 'Copied') : tr(lang, '复制', 'Copy')}
                </button>
              </div>
            </div>
            <textarea
              readOnly
              value={exportCode}
              rows={3}
              className="w-full rounded-xl bg-[#fbf8f1] border border-[#d2c5ae] p-2.5 text-xs font-mono text-[#383128] resize-none focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#3d362c] block">
              {tr(lang, '粘贴存档码恢复进度', 'Paste Save Code to Restore')}
            </label>
            <textarea
              value={importCode}
              onChange={e => onImportCodeChange(e.target.value)}
              rows={3}
              placeholder={tr(lang, '在此粘贴导出的 Base64 存档码…', 'Paste exported Base64 save code here…')}
              className="w-full rounded-xl bg-[#fbf8f1] border border-[#d2c5ae] focus:border-[#2e6f5e] p-2.5 text-xs font-mono text-[#1f1c17] placeholder:text-[#8c7f6c] resize-none focus:outline-none"
            />
            <button
              onClick={onImport}
              disabled={!importCode.trim()}
              className="w-full py-2.5 rounded-xl bg-[#2e6f5e] hover:bg-[#24594b] disabled:opacity-45 disabled:cursor-not-allowed text-[#faf6ee] text-xs font-semibold tracking-wider transition cursor-pointer"
            >
              {tr(lang, '导入并覆盖存档', 'Import & Restore Save')}
            </button>
            {backupMsg && (
              <p className={`text-xs text-center pt-1 font-medium ${backupMsg.ok ? 'text-[#2e6f5e]' : 'text-[#a63a2a]'}`}>
                {backupMsg.text}
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
