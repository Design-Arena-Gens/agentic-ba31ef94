import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const maxDuration = 60;

interface VideoClip {
  id: string;
  start: number;
  end: number;
  caption: string;
  subtitle: string;
}

// Generate SRT subtitle format
function generateSRT(clips: VideoClip[]): string {
  let srt = '';
  clips.forEach((clip, index) => {
    const startTime = formatSRTTime(clip.start);
    const endTime = formatSRTTime(clip.end);

    srt += `${index + 1}\n`;
    srt += `${startTime} --> ${endTime}\n`;
    srt += `${clip.subtitle}\n\n`;
  });
  return srt;
}

function formatSRTTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);

  return `${pad(hours)}:${pad(minutes)}:${pad(secs)},${pad(ms, 3)}`;
}

function pad(num: number, size: number = 2): string {
  return num.toString().padStart(size, '0');
}

// Generate VTT subtitle format
function generateVTT(clips: VideoClip[]): string {
  let vtt = 'WEBVTT\n\n';
  clips.forEach((clip, index) => {
    const startTime = formatVTTTime(clip.start);
    const endTime = formatVTTTime(clip.end);

    vtt += `${index + 1}\n`;
    vtt += `${startTime} --> ${endTime}\n`;
    vtt += `${clip.subtitle}\n\n`;
  });
  return vtt;
}

function formatVTTTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);

  return `${pad(hours)}:${pad(minutes)}:${pad(secs)}.${pad(ms, 3)}`;
}

// Generate JSON export with all clip data
function generateJSON(clips: VideoClip[]): string {
  return JSON.stringify(
    {
      version: '1.0',
      clips: clips.map((clip) => ({
        id: clip.id,
        timeRange: {
          start: clip.start,
          end: clip.end,
          duration: clip.end - clip.start,
        },
        caption: clip.caption,
        subtitle: clip.subtitle,
      })),
      metadata: {
        totalClips: clips.length,
        totalDuration: clips.reduce((acc, clip) => acc + (clip.end - clip.start), 0),
        exportedAt: new Date().toISOString(),
      },
    },
    null,
    2
  );
}

// Simulate video processing with FFmpeg
async function processClips(clips: VideoClip[]): Promise<{
  subtitles: { srt: string; vtt: string };
  metadata: any;
}> {
  // In a real implementation, this would:
  // 1. Use FFmpeg to cut video segments
  // 2. Burn in captions/subtitles using FFmpeg filters
  // 3. Export individual clip files or merged video
  // 4. Generate downloadable files

  // Simulated processing
  await new Promise((resolve) => setTimeout(resolve, 1500));

  return {
    subtitles: {
      srt: generateSRT(clips),
      vtt: generateVTT(clips),
    },
    metadata: {
      clipsCount: clips.length,
      totalDuration: clips.reduce((acc, clip) => acc + (clip.end - clip.start), 0),
      exportFormat: 'mp4',
      captionsIncluded: true,
      subtitlesIncluded: true,
    },
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { clips, videoName } = body;

    if (!clips || clips.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No clips provided' },
        { status: 400 }
      );
    }

    // Process all clips
    const result = await processClips(clips);

    // Generate downloadable files data
    const exportData = {
      subtitles: result.subtitles,
      metadata: result.metadata,
      clips: generateJSON(clips),
      instructions: {
        srtFile: 'Gunakan file .srt untuk subtitle di video player',
        vttFile: 'Gunakan file .vtt untuk subtitle di web player',
        jsonFile: 'Data lengkap semua clips untuk editing lebih lanjut',
        videoProcessing:
          'Untuk membuat video actual, gunakan FFmpeg dengan perintah berikut untuk setiap clip:',
        ffmpegCommand: clips
          .map(
            (clip: VideoClip, i: number) =>
              `ffmpeg -i input.mp4 -ss ${clip.start} -to ${clip.end} -vf "drawtext=text='${clip.caption}':fontsize=48:fontcolor=white:x=(w-text_w)/2:y=h-th-50:box=1:boxcolor=black@0.5:boxborderw=5" -c:v libx264 -c:a aac clip_${i + 1}.mp4`
          )
          .join('\n\n'),
      },
    };

    return NextResponse.json({
      success: true,
      message: 'Clips berhasil diproses!',
      data: exportData,
      downloadLinks: {
        srt: 'data:text/plain;charset=utf-8,' + encodeURIComponent(result.subtitles.srt),
        vtt: 'data:text/plain;charset=utf-8,' + encodeURIComponent(result.subtitles.vtt),
        json: 'data:application/json;charset=utf-8,' + encodeURIComponent(generateJSON(clips)),
      },
    });
  } catch (error) {
    console.error('Error exporting clips:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to export clips: ' + (error as Error).message },
      { status: 500 }
    );
  }
}
