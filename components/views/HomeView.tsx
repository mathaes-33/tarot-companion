
import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import type { JournalEntry, DrawnCard, Interpretation, TarotCard, Spread, ManualCardState } from '../../types';
import { useAlmanac } from '../../hooks/useAlmanac';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { useJournalStore } from '../../store/journalStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useUiStore } from '../../store/uiStore';
import { TAROT_DECK } from '../../data/cards';
import { SPREADS } from '../../data/spreads';
import { getRandomInt, getRandomBoolean } from '../../lib/crypto';
import { getSpreadInterpretation, identifyCardFromImage, generateCardImage } from '../../services/geminiService';
import Spinner from '../Spinner';
import ReadingSetup from '../home/ReadingSetup';
import InputMethodSelector from '../home/InputMethodSelector';
import ReadingResult from '../home/ReadingResult';
import CameraModal from '../home/CameraModal';

const CARD_MAP = new Map<string, TarotCard>();
TAROT_DECK.forEach(c => {
  CARD_MAP.set(c.name.toLowerCase().replace(/[.,]/g, ''), c);
});

const findCardByName = (name: string): TarotCard | undefined => {
  if (!name) return undefined;
  const normalizedName = name.toLowerCase().trim().replace(/[.,]/g, '');
  return CARD_MAP.get(normalizedName);
};

const HomeView: React.FC = () => {
  const { settings } = useSettingsStore();
  const { addEntry } = useJournalStore();
  const { showToast, setActiveView } = useUiStore();

  const [drawnCards, setDrawnCards] = useState<DrawnCard[]>([]);
  const [interpretation, setInterpretation] = useState<Interpretation | null>(null);
  const [impression, setImpression] = useState('');
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const almanac = useAlmanac();

  const availableDeck = useMemo(() => {
    switch (settings.deckType) {
      case 'major':
        return TAROT_DECK.filter(c => c.arcana === 'Major');
      case 'minor':
        return TAROT_DECK.filter(c => c.arcana === 'Minor');
      case 'full':
      default:
        return TAROT_DECK;
    }
  }, [settings.deckType]);

  const availableSpreads = useMemo(() => {
    return SPREADS.filter(s => s.cardCount <= availableDeck.length);
  }, [availableDeck]);

  const [selectedSpreadId, setSelectedSpreadId] = useState<string>(availableSpreads[0].id);
  
  useEffect(() => {
    if (!availableSpreads.find(s => s.id === selectedSpreadId)) {
      setSelectedSpreadId(availableSpreads[0].id);
    }
  }, [availableSpreads, selectedSpreadId]);
  
  const selectedSpread = useMemo(() => availableSpreads.find(s => s.id === selectedSpreadId)!, [selectedSpreadId, availableSpreads]);
  
  const [manualCardState, setManualCardState] = useState<ManualCardState[]>([]);
  
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const resetState = useCallback(() => {
    setDrawnCards([]);
    setInterpretation(null);
    setImpression('');
    setError(null);
    setIsLoading(false);
    setLoadingMessage('');
  }, []);

  useEffect(() => {
    resetState();
    if (availableDeck.length > 0 && selectedSpread) {
      setManualCardState(
        Array(selectedSpread.cardCount).fill(null).map(() => ({
          cardId: availableDeck[0].id,
          reversed: false,
        }))
      );
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSpreadId, availableDeck, resetState]);
  
  // This effect triggers when cards are drawn and ready for interpretation.
  useEffect(() => {
    if (drawnCards.length > 0 && interpretation === null && !isLoading && !error) {
      let isCancelled = false;

      const performReading = async () => {
        try {
          // Kick off interpretation and all image generations in parallel.
          const interpretationPromise = getSpreadInterpretation(drawnCards, almanac, selectedSpread.name, question);

          const imagePromises = drawnCards.map(dc =>
            generateCardImage(dc.card.name)
              .catch(err => {
                console.warn(`Failed to generate image for ${dc.card.name}`, err);
                return null; // Return null on failure so Promise.all doesn't reject.
              })
          );
          
          // Wait for all promises to settle.
          const [interpretationResult, ...imageUrls] = await Promise.all([interpretationPromise, ...imagePromises]);
          
          if (isCancelled) return;

          // Update state with results.
          setInterpretation(interpretationResult as Interpretation);
          
          const updatedCards = drawnCards.map((card, index) => ({
            ...card,
            imageUrl: imageUrls[index] as string | undefined,
          }));
          setDrawnCards(updatedCards);

        } catch (err) {
          if (!isCancelled) {
            const message = err instanceof Error ? err.message : 'An unknown error occurred.';
            setError(`Reading failed: ${message}`);
            // Keep drawn cards visible even if interpretation fails.
          }
        }
      };

      performReading();
      return () => { isCancelled = true; };
    }
  }, [drawnCards, interpretation, isLoading, error, selectedSpread.name, almanac, question]);


  const handleDigitalDraw = () => {
    if (selectedSpread.cardCount > availableDeck.length) {
      setError(`The selected deck is too small for a "${selectedSpread.name}" spread.`);
      return;
    }
    resetState();
    setIsLoading(true);
    setLoadingMessage('Shuffling the deck...');

    setTimeout(() => {
      const deckCopy = [...availableDeck];
      const cards: DrawnCard[] = [];
      for (let i = 0; i < selectedSpread.cardCount; i++) {
        if (deckCopy.length === 0) break;
        const randomIndex = getRandomInt(deckCopy.length);
        const card = deckCopy.splice(randomIndex, 1)[0];
        cards.push({
          card,
          reversed: settings.includeReversals && getRandomBoolean(0.3),
          position: selectedSpread.positions[i].title,
        });
      }
      setDrawnCards(cards);
      setIsLoading(false);
    }, 1000);
  };
  
  const handleManualDraw = () => {
    resetState();
    const cards: DrawnCard[] = manualCardState.map((state, i) => {
      const card = availableDeck.find(c => c.id === state.cardId)!;
      return {
        card,
        reversed: state.reversed,
        position: selectedSpread.positions[i].title,
      };
    });
    setDrawnCards(cards);
  };

  const processImage = async (base64: string) => {
    resetState();
    setIsLoading(true);
    setLoadingMessage('Identifying your card...');
    try {
      const cardName = await identifyCardFromImage(base64);
      if (cardName) {
        const card = findCardByName(cardName);
        if (card) {
          setDrawnCards([{
            card,
            reversed: false, // Photo identification assumes upright
            position: selectedSpread.positions[0].title,
          }]);
        } else {
          setError(`Identified "${cardName}", but it's not in the deck.`);
        }
      } else {
        setError("Could not identify a card in the image. Please try again.");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        const base64 = dataUrl.split(',')[1];
        processImage(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const openCamera = async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setIsCameraOpen(true);
        }
      } catch (err) {
        setError("Could not access camera. Please grant permission and try again.");
      }
    } else {
      setError("Camera access is not supported by your browser.");
    }
  };
  
  const closeCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setIsCameraOpen(false);
  };

  const handleTakePicture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg').split(',')[1];
        processImage(base64);
      }
    }
    closeCamera();
  };

  const onSpeechResult = useCallback((transcript: string) => {
    const foundCard = findCardByName(transcript);
    if (foundCard) {
      resetState();
      setDrawnCards([{ 
        card: foundCard, 
        reversed: false,
        position: selectedSpread.positions[0].title,
      }]);
    } else {
      setError(`Could not find a card matching "${transcript}". Please try again.`);
    }
  }, [resetState, selectedSpread.positions]);

  const { isListening, toggleListening } = useSpeechRecognition({
    onResult: onSpeechResult,
    onError: setError,
  });

  const handleStartListening = () => {
    resetState();
    toggleListening();
  };

  const handleSaveEntry = () => {
    if (drawnCards.length === 0 || !interpretation) return;
    const now = new Date();
    const newEntry: JournalEntry = {
      id: crypto.randomUUID(),
      dateISO: now.toISOString().slice(0, 10),
      question: question || undefined,
      drawnCards,
      impression,
      interpretation,
      almanac,
      createdAt: now.toISOString(),
    };
    addEntry(newEntry);
    showToast('Entry saved successfully.');
    setActiveView('journal');
    setQuestion('');
    resetState();
  };
  
  const handleNewReading = () => {
    setQuestion('');
    resetState();
  };

  const handleSaveImage = (imageUrl: string, cardName: string) => {
    if (!imageUrl) return;
    const link = document.createElement('a');
    link.href = imageUrl;
    const sanitizedCardName = cardName.replace(/\s+/g, '_');
    link.download = `TarotCompanion_${sanitizedCardName}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const showSetup = drawnCards.length === 0 && !isLoading && !isCameraOpen;
  const showResult = drawnCards.length > 0 && !isLoading;

  return (
    <div className="space-y-8">
      {showSetup && (
        <section className="bg-surface rounded-card shadow-main p-6 space-y-6 card-border">
          <h2 className="text-3xl font-serif font-bold text-accent mb-2 text-center">Start Your Reading</h2>
          <ReadingSetup
            selectedSpreadId={selectedSpreadId}
            setSelectedSpreadId={setSelectedSpreadId}
            availableSpreads={availableSpreads}
            selectedSpread={selectedSpread}
            question={question}
            setQuestion={setQuestion}
          />
          <InputMethodSelector
            selectedSpread={selectedSpread}
            handleDigitalDraw={handleDigitalDraw}
            handleManualDraw={handleManualDraw}
            openCamera={openCamera}
            handleToggleListening={handleStartListening}
            isListening={isListening}
            manualCardState={manualCardState}
            setManualCardState={setManualCardState}
            availableDeck={availableDeck}
            settings={settings}
            handleFileSelected={handleFileSelected}
          />
        </section>
      )}

      {isLoading && (
        <div className="flex justify-center items-center py-20">
          <Spinner message={loadingMessage} />
        </div>
      )}

      {error && (
        <div role="alert" className="bg-red-500/10 border border-red-500/30 text-red-300 p-4 rounded-lg text-center">
          <p>{error}</p>
          <button onClick={resetState} className="mt-2 bg-red-500/20 px-3 py-1 rounded-md text-sm hover:bg-red-500/40">Try Again</button>
        </div>
      )}

      <CameraModal
        isOpen={isCameraOpen}
        onClose={closeCamera}
        onTakePicture={handleTakePicture}
        videoRef={videoRef}
        canvasRef={canvasRef}
      />
      
      {showResult && (
        <ReadingResult
            selectedSpread={selectedSpread}
            drawnCards={drawnCards}
            interpretation={interpretation}
            question={question}
            impression={impression}
            setImpression={setImpression}
            handleSaveEntry={handleSaveEntry}
            handleNewReading={handleNewReading}
            handleSaveImage={handleSaveImage}
        />
      )}
    </div>
  );
};

export default HomeView;
