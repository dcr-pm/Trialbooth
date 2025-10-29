import React, { useState, useCallback } from 'react';
import type { ImageData } from './types';
import { ImageInput } from './components/ImageInput';
import { Spinner } from './components/Spinner';
import { Icon } from './components/Icon';
import { generateTryOnImage } from './services/geminiService';
import { downloadImage } from './utils/imageUtils';

const App: React.FC = () => {
  const [personImage, setPersonImage] = useState<ImageData | null>(null);
  const [clothingImage, setClothingImage] = useState<ImageData | null>(null);
  const [targetPersonDescription, setTargetPersonDescription] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<ImageData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [inputResetKey, setInputResetKey] = useState(1);

  const handleGenerate = useCallback(async () => {
    if (!personImage || !clothingImage) {
      setError('Please provide both your photo and a clothing item.');
      return;
    }
    setError(null);
    setIsLoading(true);
    setGeneratedImage(null);

    try {
      const result = await generateTryOnImage(personImage, clothingImage, targetPersonDescription);
      setGeneratedImage(result);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [personImage, clothingImage, targetPersonDescription]);

  const handleReset = useCallback(() => {
    setPersonImage(null);
    setClothingImage(null);
    setTargetPersonDescription('');
    setGeneratedImage(null);
    setIsLoading(false);
    setError(null);
    setInputResetKey(prevKey => prevKey + 1);
  }, []);

  const canGenerate = personImage && clothingImage && !isLoading;

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-gray-800 flex flex-col items-center p-4 sm:p-6 md:p-8">
      <main className="w-full max-w-2xl mx-auto">
        <div className="text-center mb-8 bg-gradient-to-br from-cyan-400 to-teal-500 p-6 sm:p-8 rounded-2xl shadow-lg">
            <div className="flex items-center justify-center gap-3">
                <Icon type="wardrobe" className="w-10 h-10 sm:w-12 sm:h-12 text-white"/>
                <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
                    TrialBooth
                </h1>
            </div>
          <p className="mt-3 text-cyan-50 max-w-md mx-auto">
            Virtually try on any clothing item. Upload your photo, add a clothing image, and see your new look.
          </p>
        </div>
        
        <div className="flex items-center justify-center gap-2 text-sm text-gray-500 bg-gray-100 p-2 rounded-lg mb-8">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" /></svg>
            <span>Privacy first. Your images are not stored.</span>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg shadow-cyan-500/10 border border-gray-200/80 space-y-6">
          <ImageInput
            key={`person-${inputResetKey}`} 
            onImageReady={setPersonImage} 
            label="1. Your Photo" 
            instruction="Upload a clear photo of yourself from your device."
            iconType="person"
          />
          <ImageInput
            key={`clothing-${inputResetKey}`}
            onImageReady={setClothingImage} 
            label="2. Clothing Item" 
            instruction="Upload a screenshot from a website or a photo of a clothing item."
            iconType="shirt"
          />

          <div>
              <label htmlFor="target-person" className="block text-sm font-bold text-gray-700 mb-1">
                  3. Target Person (Optional)
              </label>
              <p className="text-xs text-gray-500 mb-2">If your photo has multiple people, describe who should try on the clothing (e.g., "person on the left").</p>
              <input
                  id="target-person"
                  type="text"
                  value={targetPersonDescription}
                  onChange={(e) => setTargetPersonDescription(e.target.value)}
                  placeholder="e.g., the person in the red shirt"
                  className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-cyan-400 focus:outline-none transition-all"
              />
          </div>

          <button
            onClick={handleGenerate}
            disabled={!canGenerate}
            className="w-full py-4 px-6 bg-gradient-to-r from-cyan-500 to-teal-500 text-white font-bold text-lg rounded-lg shadow-lg hover:shadow-cyan-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:shadow-none flex items-center justify-center gap-3 group"
          >
            <Icon type="sparkles" className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
            <span>{isLoading ? 'Generating...' : 'Generate Look'}</span>
          </button>
          {error && <p className="text-red-600 text-sm text-center bg-red-100 p-3 rounded-lg">{error}</p>}
        </div>

        <div className="mt-8 bg-cyan-50 border-2 border-cyan-200/80 p-4 sm:p-5 rounded-2xl text-cyan-800">
            <div className="flex items-start gap-3">
                <Icon type="info" className="w-6 h-6 text-cyan-500 mt-1 flex-shrink-0" />
                <div>
                    <h3 className="font-bold text-cyan-900">Pro Tips & Disclaimers</h3>
                    <ul className="list-disc list-outside text-sm text-cyan-700/90 space-y-1 mt-2 ml-5">
                        <li>For best results, upload a clear, front-facing image of the clothing item. While the AI is smart, images of just the garment often work best.</li>
                        <li>Use a high-quality photo where your body is clearly visible and not obstructed.</li>
                        <li>Not satisfied? Try generating again! AI can be creative, and a second try may create a better look.</li>
                        <li>This is experimental AI. It may produce unexpected or inaccurate results.</li>
                    </ul>
                </div>
            </div>
        </div>

        <div className="mt-8 bg-white p-4 rounded-2xl shadow-lg shadow-cyan-500/10 border border-gray-200/80">
          <div className="w-full bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center relative aspect-[4/5] min-h-[400px]">
            {isLoading && (
                <div className='flex flex-col items-center gap-4 text-gray-500'>
                    <Spinner />
                    <p className="font-semibold">Creating your new look...</p>
                    <p className="text-sm max-w-xs text-center">This can take a moment. The model is virtually tailoring the item just for you!</p>
                </div>
            )}
            {!isLoading && generatedImage && (
              <>
                <img src={`data:${generatedImage.mimeType};base64,${generatedImage.base64}`} alt="Generated try-on look" className="w-full h-full object-contain rounded-lg"/>
                <div className="absolute top-4 right-4 flex flex-col sm:flex-row gap-2">
                    <button onClick={() => downloadImage(generatedImage)} className="bg-cyan-500 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-cyan-600 transition-all flex items-center gap-2 justify-center">
                        <Icon type="download" className="w-5 h-5"/>
                        <span>Download</span>
                    </button>
                    <button onClick={handleReset} className="bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-gray-700 transition-all flex items-center gap-2 justify-center">
                        <Icon type="reset" className="w-5 h-5"/>
                        <span>Start Over</span>
                    </button>
                </div>
              </>
            )}
              {!isLoading && !generatedImage && (
                <div className="text-center text-gray-500 p-4">
                    <Icon type="shirt" className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-xl font-bold text-gray-700">Your Result Awaits</h3>
                    <p className="mt-1">Generated looks will appear here.</p>
                    <p className="mt-1 text-sm text-gray-400">Once ready, you can download your new look!</p>
                </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
