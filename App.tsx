import React, { useState, useEffect, useCallback } from 'react';
import { convertVideoToAudio } from './services/ffmpegService';
import Button from './components/Button';
import FileUpload from './components/FileUpload';

const App: React.FC = () => {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Clean up the audio URL when the component unmounts or a new video is selected
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const handleFileChange = useCallback((file: File | null) => {
    setVideoFile(file);
    setAudioUrl(null); // Clear previous audio when a new video is selected
    setError(null);
  }, []);

  const handleConvert = useCallback(async () => {
    if (!videoFile) {
      setError('Please select a video file first.');
      return;
    }

    setLoading(true);
    setError(null);
    setAudioUrl(null);

    try {
      const audioBlob = await convertVideoToAudio(videoFile);
      if (audioBlob) {
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
      } else {
        setError('Conversion failed: No audio data returned.');
      }
    } catch (err: any) {
      console.error('Conversion error:', err);
      setError(`Failed to convert video: ${err.message || 'An unknown error occurred.'}`);
    } finally {
      setLoading(false);
    }
  }, [videoFile]); // Dependency on videoFile is correct here as it's the input for conversion

  return (
    <div className="bg-gray-900 bg-opacity-80 rounded-2xl shadow-xl p-6 md:p-10 max-w-2xl w-full text-center border border-indigo-700">
      <h1 className="text-4xl md:text-5xl font-extrabold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
        Video to Audio Converter
      </h1>
      <p className="text-lg text-gray-300 mb-8 max-w-md mx-auto">
        Effortlessly extract audio from your video files directly in your browser.
        Supports common video formats and outputs high-quality MP3.
      </p>

      <div className="flex flex-col items-center justify-center gap-6 mb-8">
        <FileUpload
          onFileChange={handleFileChange}
          label="Select Video File"
          accept="video/*"
          currentFileName={videoFile?.name}
        />

        <Button
          onClick={handleConvert}
          loading={loading}
          disabled={!videoFile || loading}
          size="lg"
          className="w-full sm:w-auto"
        >
          Convert to MP3
        </Button>
      </div>

      {loading && (
        <div className="flex items-center justify-center space-x-2 text-indigo-300 mt-4">
          <svg className="animate-bounce h-6 w-6" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm-1-10a1 1 0 112 0v3a1 1 0 11-2 0V8zm-2.025 5.013a.999.999 0 00-.819 1.54L9 16.5l2.844-4.947a1 1 0 10-1.733-1l-.548.95L9.5 13.5l-1.925-.325z" clipRule="evenodd"></path>
          </svg>
          <span className="text-xl">Conversion in progress... This may take a moment.</span>
        </div>
      )}

      {error && (
        <div className="bg-red-800 text-red-100 p-4 rounded-lg mt-6 shadow-md" role="alert">
          <p className="font-bold">Error:</p>
          <p>{error}</p>
          {error.includes("FFmpeg not initialized") && (
            <p className="mt-2 text-sm">Please ensure your browser supports WebAssembly and try again. It might also be a temporary network issue preventing FFmpeg core files from loading.</p>
          )}
        </div>
      )}

      {audioUrl && (
        <div className="mt-8">
          <h2 className="text-2xl font-bold mb-4 text-indigo-200">Converted Audio</h2>
          <audio controls src={audioUrl} className="w-full max-w-md mx-auto rounded-lg shadow-lg bg-gray-700 p-2">
            Your browser does not support the audio element.
          </audio>
          <a
            href={audioUrl}
            download={`${videoFile?.name.split('.').slice(0, -1).join('.') || 'converted-audio'}.mp3`}
            className="mt-4 inline-block bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-5 rounded-lg shadow-md transition duration-200 ease-in-out"
          >
            Download MP3
          </a>
        </div>
      )}

      <div className="mt-10 text-gray-400 text-sm">
        <p>Powered by <a href="https://ffmpegwasm.org/" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">FFmpeg.wasm</a></p>
      </div>
    </div>
  );
};

export default App;