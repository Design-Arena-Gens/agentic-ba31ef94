'use client';

import { useState } from 'react';
import { Upload, Video, Scissors, Type, Subtitles, Download, Sparkles, Clock, FileVideo } from 'lucide-react';

interface VideoClip {
  id: string;
  start: number;
  end: number;
  caption: string;
  subtitle: string;
  preview?: string;
}

export default function Home() {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [clips, setClips] = useState<VideoClip[]>([]);
  const [processing, setProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setVideoFile(file);
      setVideoUrl(URL.createObjectURL(file));
    }
  };

  const processVideo = async () => {
    if (!videoFile) return;

    setProcessing(true);
    setCurrentStep('Menganalisis video...');

    try {
      const formData = new FormData();
      formData.append('video', videoFile);

      const response = await fetch('/api/process-video', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        setAnalysisResult(result.analysis);
        setClips(result.clips);
        setCurrentStep('Selesai!');
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Error processing video:', error);
      setCurrentStep('Error: ' + (error as Error).message);
    } finally {
      setProcessing(false);
    }
  };

  const addManualClip = () => {
    const newClip: VideoClip = {
      id: Date.now().toString(),
      start: 0,
      end: 10,
      caption: 'Caption baru',
      subtitle: 'Subtitle baru',
    };
    setClips([...clips, newClip]);
  };

  const updateClip = (id: string, field: keyof VideoClip, value: any) => {
    setClips(clips.map(clip =>
      clip.id === id ? { ...clip, [field]: value } : clip
    ));
  };

  const deleteClip = (id: string) => {
    setClips(clips.filter(clip => clip.id !== id));
  };

  const exportClips = async () => {
    setProcessing(true);
    setCurrentStep('Membuat video dengan caption dan subtitle...');

    try {
      const response = await fetch('/api/export-clips', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clips,
          videoName: videoFile?.name,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setCurrentStep('Video berhasil dibuat! Siap diunduh.');
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Error exporting clips:', error);
      setCurrentStep('Error: ' + (error as Error).message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Video className="w-12 h-12 text-purple-600" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              AI Video Clipper
            </h1>
          </div>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Buat potongan video dengan caption & subtitle otomatis menggunakan AI
          </p>
        </div>

        {/* Upload Section */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3 mb-6">
              <Upload className="w-6 h-6 text-purple-600" />
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Upload Video</h2>
            </div>

            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 text-center hover:border-purple-500 transition-colors">
              <input
                type="file"
                accept="video/*"
                onChange={handleFileUpload}
                className="hidden"
                id="video-upload"
              />
              <label htmlFor="video-upload" className="cursor-pointer">
                <FileVideo className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p className="text-lg text-gray-600 dark:text-gray-300 mb-2">
                  {videoFile ? videoFile.name : 'Klik untuk upload video'}
                </p>
                <p className="text-sm text-gray-500">MP4, MOV, AVI, atau format video lainnya</p>
              </label>
            </div>

            {videoUrl && (
              <div className="mt-6">
                <video
                  src={videoUrl}
                  controls
                  className="w-full rounded-lg shadow-lg"
                />
              </div>
            )}

            {videoFile && !processing && (
              <button
                onClick={processVideo}
                className="w-full mt-6 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5" />
                Analisis Video dengan AI
              </button>
            )}

            {processing && (
              <div className="mt-6 text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-purple-200 border-t-purple-600 mb-4"></div>
                <p className="text-gray-600 dark:text-gray-300">{currentStep}</p>
              </div>
            )}
          </div>
        </div>

        {/* Analysis Result */}
        {analysisResult && (
          <div className="max-w-4xl mx-auto mb-8">
            <div className="bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900 dark:to-blue-900 rounded-2xl shadow-lg p-6 border border-purple-200 dark:border-purple-700">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Hasil Analisis AI</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                  <Clock className="w-6 h-6 text-purple-600 mb-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-300">Durasi</p>
                  <p className="text-lg font-bold text-gray-800 dark:text-white">{analysisResult.duration}s</p>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                  <Scissors className="w-6 h-6 text-blue-600 mb-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-300">Potongan</p>
                  <p className="text-lg font-bold text-gray-800 dark:text-white">{analysisResult.clipsCount}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                  <Subtitles className="w-6 h-6 text-green-600 mb-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-300">Caption</p>
                  <p className="text-lg font-bold text-gray-800 dark:text-white">Auto</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Clips Editor */}
        {clips.length > 0 && (
          <div className="max-w-4xl mx-auto mb-8">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Scissors className="w-6 h-6 text-purple-600" />
                  <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Potongan Video</h2>
                </div>
                <button
                  onClick={addManualClip}
                  className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                >
                  + Tambah Clip
                </button>
              </div>

              <div className="space-y-4">
                {clips.map((clip, index) => (
                  <div key={clip.id} className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6 border border-gray-200 dark:border-gray-600">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                        Clip {index + 1}
                      </h3>
                      <button
                        onClick={() => deleteClip(clip.id)}
                        className="text-red-500 hover:text-red-700 transition-colors"
                      >
                        Hapus
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          <Clock className="inline w-4 h-4 mr-1" />
                          Waktu Mulai (detik)
                        </label>
                        <input
                          type="number"
                          value={clip.start}
                          onChange={(e) => updateClip(clip.id, 'start', parseFloat(e.target.value))}
                          className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:ring-2 focus:ring-purple-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          <Clock className="inline w-4 h-4 mr-1" />
                          Waktu Selesai (detik)
                        </label>
                        <input
                          type="number"
                          value={clip.end}
                          onChange={(e) => updateClip(clip.id, 'end', parseFloat(e.target.value))}
                          className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:ring-2 focus:ring-purple-500"
                        />
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        <Type className="inline w-4 h-4 mr-1" />
                        Caption
                      </label>
                      <input
                        type="text"
                        value={clip.caption}
                        onChange={(e) => updateClip(clip.id, 'caption', e.target.value)}
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:ring-2 focus:ring-purple-500"
                        placeholder="Masukkan caption untuk clip ini"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        <Subtitles className="inline w-4 h-4 mr-1" />
                        Subtitle
                      </label>
                      <textarea
                        value={clip.subtitle}
                        onChange={(e) => updateClip(clip.id, 'subtitle', e.target.value)}
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:ring-2 focus:ring-purple-500"
                        rows={3}
                        placeholder="Masukkan subtitle untuk clip ini"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={exportClips}
                disabled={processing}
                className="w-full mt-6 bg-gradient-to-r from-green-600 to-blue-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-green-700 hover:to-blue-700 transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-5 h-5" />
                Export Semua Clips
              </button>
            </div>
          </div>
        )}

        {/* Features Section */}
        <div className="max-w-6xl mx-auto mt-16">
          <h2 className="text-3xl font-bold text-center text-gray-800 dark:text-white mb-12">
            Fitur Lengkap
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
              <Scissors className="w-12 h-12 text-purple-600 mb-4" />
              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
                Potong Video Otomatis
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                AI menganalisis video dan membuat potongan otomatis berdasarkan scene detection
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
              <Type className="w-12 h-12 text-blue-600 mb-4" />
              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
                Caption Otomatis
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Tambahkan caption menarik untuk setiap potongan video secara otomatis
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
              <Subtitles className="w-12 h-12 text-green-600 mb-4" />
              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
                Subtitle & Terjemahan
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Generate subtitle otomatis dan terjemahkan ke berbagai bahasa
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
