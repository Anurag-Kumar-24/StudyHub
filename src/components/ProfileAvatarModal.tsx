import React, { useEffect, useRef, useState } from 'react';
import { Check, Link2, RotateCcw, Upload, X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { DEFAULT_AVATAR_URL, PRESET_AVATARS, resizeImageFileToDataUrl } from '../lib/avatars';
import { AvatarImg } from './AvatarImg';

interface ProfileAvatarModalProps {
  open: boolean;
  onClose: () => void;
}

export function ProfileAvatarModal({ open, onClose }: ProfileAvatarModalProps) {
  const { authMode, workspace, updateProfile } = useWorkspace();
  const [draftUrl, setDraftUrl] = useState(workspace?.profile.avatarUrl || DEFAULT_AVATAR_URL);
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [showUrlField, setShowUrlField] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && workspace) {
      setDraftUrl(workspace.profile.avatarUrl || DEFAULT_AVATAR_URL);
      setCustomUrlInput(
        workspace.profile.avatarUrl.startsWith('https://') ? workspace.profile.avatarUrl : ''
      );
      setShowUrlField(false);
      setError(null);
    }
  }, [open, workspace]);

  if (!open || !workspace) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    try {
      const dataUrl = await resizeImageFileToDataUrl(file);
      setDraftUrl(dataUrl);
      setCustomUrlInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process image.');
    }
  };

  const handleApplyUrl = () => {
    const trimmed = customUrlInput.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith('https://')) {
      setError('Custom image URL must start with https://');
      return;
    }
    setError(null);
    setDraftUrl(trimmed);
  };

  const handleSave = async () => {
    setError(null);
    setSaving(true);
    try {
      await updateProfile(workspace.profile.fullName, draftUrl || DEFAULT_AVATAR_URL);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile picture.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold">Profile Picture</h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              View your current photo or choose a new profile picture.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile picture dialog"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Large Profile Picture Preview */}
        <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-xl bg-slate-50 dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800">
          <AvatarImg
            src={draftUrl}
            alt={workspace.profile.fullName}
            fullName={workspace.profile.fullName}
            className="w-32 h-32 ring-2 ring-violet-500/30"
          />
          <div className="space-y-3 text-center sm:text-left min-w-0 flex-1">
            <div>
              <div className="font-display text-base font-bold truncate">
                {workspace.profile.fullName}
              </div>
              <div className="text-xs text-slate-500 dark:text-zinc-400 truncate">
                {authMode === 'guest' ? 'Guest Session' : `@${workspace.profile.username}`}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3.5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photo</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setDraftUrl(DEFAULT_AVATAR_URL);
                  setCustomUrlInput('');
                }}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800 text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={() => setShowUrlField((v) => !v)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800 text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>Image URL</span>
              </button>
            </div>
          </div>
        </div>

        {showUrlField && (
          <div className="flex items-center gap-2">
            <input
              type="url"
              value={customUrlInput}
              onChange={(e) => setCustomUrlInput(e.target.value)}
              placeholder="https://example.com/photo.jpg"
              className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
            <button
              type="button"
              onClick={handleApplyUrl}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-900 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Preview
            </button>
          </div>
        )}

        {/* Preset Avatars */}
        <div className="space-y-2.5">
          <div className="text-xs font-medium text-slate-600 dark:text-zinc-300">
            Choose a StudyHub Avatar
          </div>
          <div className="grid grid-cols-5 gap-2.5">
            {PRESET_AVATARS.map((preset) => {
              const selected = draftUrl === preset.url;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setError(null);
                    setDraftUrl(preset.url);
                    setCustomUrlInput('');
                  }}
                  title={preset.label}
                  className={`relative p-1.5 rounded-xl border transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                    selected
                      ? 'border-violet-500 bg-violet-500/10 ring-1 ring-violet-500'
                      : 'border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <AvatarImg src={preset.url} alt={preset.label} className="w-12 h-12" />
                  <span className="text-[10px] text-slate-600 dark:text-zinc-400 truncate w-full text-center">
                    {preset.label}
                  </span>
                  {selected && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-violet-600 text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <p className="text-xs text-rose-500 font-medium">{error}</p>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            {saving ? 'Saving...' : 'Save Profile Picture'}
          </button>
        </div>
      </div>
    </div>
  );
}
