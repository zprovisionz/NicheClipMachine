import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Link as LinkIcon, FileAudio, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { supabase } from '../../lib/supabase';

type SourceMode = 'file' | 'url';

export function UploadPage() {
  const { profile, canUploadEpisode, refreshProfile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<SourceMode>('file');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const allowed = canUploadEpisode();

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped && isValidAudioFile(dropped)) {
      setFile(dropped);
      if (!title) setTitle(dropped.name.replace(/\.[^.]+$/, ''));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected && isValidAudioFile(selected)) {
      setFile(selected);
      if (!title) setTitle(selected.name.replace(/\.[^.]+$/, ''));
    }
  };

  const isValidAudioFile = (f: File) => {
    const valid = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'video/mp4', 'audio/x-m4a'];
    return valid.includes(f.type);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !allowed) return;

    setUploading(true);
    try {
      let filePath: string | null = null;

      if (mode === 'file' && file) {
        const ext = file.name.split('.').pop();
        const path = `${profile.id}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('episodes')
          .upload(path, file);
        if (uploadError) throw uploadError;
        filePath = path;
      }

      const { data, error } = await supabase
        .from('episodes')
        .insert({
          user_id: profile.id,
          title: title || 'Untitled Episode',
          source_type: mode,
          source_url: mode === 'url' ? url : null,
          file_path: filePath,
          status: 'ready',
        })
        .select()
        .single();

      if (error) throw error;

      await supabase
        .from('profiles')
        .update({ episodes_used_this_month: (profile.episodes_used_this_month || 0) + 1 })
        .eq('id', profile.id);

      await refreshProfile();
      toast('success', 'Episode uploaded successfully');
      navigate(`/dashboard/episodes/${data.id}`);
    } catch (err) {
      toast('error', 'Upload failed. Please try again.');
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Upload Episode</h1>
        <p className="text-surface-500 mt-1">Add a new podcast episode to generate clips from.</p>
      </div>

      {!allowed && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-amber-800">Episode limit reached</p>
            <p className="text-sm text-amber-700 mt-1">
              You've used all episodes in your current plan. Upgrade to continue.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1.5">Episode Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input-field"
            placeholder="e.g., Ep 47: Coast FIRE Deep Dive"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-surface-700 mb-3">Source</label>
          <div className="flex gap-2 mb-4">
            <button
              type="button"
              onClick={() => setMode('file')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium border transition-all ${
                mode === 'file'
                  ? 'bg-brand-50 border-brand-300 text-brand-700'
                  : 'bg-white border-surface-200 text-surface-500 hover:border-surface-300'
              }`}
            >
              <Upload className="w-4 h-4" />
              File Upload
            </button>
            <button
              type="button"
              onClick={() => setMode('url')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium border transition-all ${
                mode === 'url'
                  ? 'bg-brand-50 border-brand-300 text-brand-700'
                  : 'bg-white border-surface-200 text-surface-500 hover:border-surface-300'
              }`}
            >
              <LinkIcon className="w-4 h-4" />
              URL / RSS
            </button>
          </div>

          {mode === 'file' ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${
                dragActive
                  ? 'border-brand-400 bg-brand-50/50'
                  : file
                    ? 'border-accent-300 bg-accent-50/30'
                    : 'border-surface-300 hover:border-surface-400 bg-surface-50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,video/mp4"
                onChange={handleFileSelect}
                className="hidden"
              />
              {file ? (
                <div className="flex flex-col items-center gap-2">
                  <FileAudio className="w-10 h-10 text-accent-500" />
                  <p className="font-medium text-surface-900">{file.name}</p>
                  <p className="text-xs text-surface-400">
                    {(file.size / (1024 * 1024)).toFixed(1)} MB
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Upload className="w-10 h-10 text-surface-400" />
                  <p className="font-medium text-surface-700">
                    Drop your audio file here or click to browse
                  </p>
                  <p className="text-xs text-surface-400">MP3, WAV, M4A, or MP4 up to 500MB</p>
                </div>
              )}
            </div>
          ) : (
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="input-field"
              placeholder="https://podcast.example.com/episode-47.mp3"
              required={mode === 'url'}
            />
          )}
        </div>

        <button
          type="submit"
          disabled={uploading || !allowed || (mode === 'file' && !file) || (mode === 'url' && !url)}
          className="btn-primary w-full py-3.5"
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" />
              Upload Episode
            </>
          )}
        </button>
      </form>
    </div>
  );
}
