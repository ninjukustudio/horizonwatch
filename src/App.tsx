/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import type {
  BookNumber,
  ChoiceOption,
  GameState,
  HeroId,
  ParsedCheckpoint,
  TurnEntry,
  TurnResponsePayload,
} from './types/horizon';
import { BOOKS, createInitialGameState } from './data/horizonLore';
import {
  buildCheckpointComparison,
  parseCheckpointFile,
  serializeJsonCheckpoint,
  serializeMarkdownCheckpoint,
} from './utils/checkpoint';
import { useFirebase } from './contexts/FirebaseContext';
import {
  appendCloudTurn,
  createCloudChronicle,
  deleteCloudChronicle,
  hydrateCloudTurnChoices,
  mergeCloudTurns,
  setActiveCloudChronicle,
  subscribeChronicleTurns,
  type ChronicleSummaryDoc,
} from './services/chronicleStore';
import { TopBar, type AppView } from './components/TopBar';
import { InitializationView } from './components/InitializationView';
import { TelemetrySidebar } from './components/TelemetrySidebar';
import { ChronicleConsole } from './components/ChronicleConsole';
import { TelemetryDetailView } from './components/TelemetryDetailView';
import { DossierView } from './components/DossierView';
import { HeptalogyIndexView } from './components/HeptalogyIndexView';
import { CompareCheckpointModal } from './components/CompareCheckpointModal';

const STORAGE_KEY = 'horizon_watch_save_v1';

const TEXT_MODEL_CASCADE_COUNT = 2;

class ApiRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
  }
}

async function parseApiJson<T>(res: Response): Promise<T> {
  const raw = await res.text();
  let parsed: unknown = null;
  if (raw) {
    try {
      parsed = JSON.parse(raw);
    } catch {
      if (!res.ok) {
        const snippet = raw.replace(/\s+/g, ' ').trim().slice(0, 140);
        throw new ApiRequestError(
          snippet
            ? `Server error (${res.status}): ${snippet}`
            : `Request failed with status ${res.status}`,
          res.status
        );
      }
      throw new ApiRequestError('Server returned an invalid JSON response.', res.status);
    }
  }
  if (!res.ok) {
    const errMessage =
      parsed &&
      typeof parsed === 'object' &&
      'error' in parsed &&
      typeof (parsed as { error?: unknown }).error === 'string'
        ? (parsed as { error: string }).error
        : `Request failed with status ${res.status}`;
    throw new ApiRequestError(errMessage, res.status);
  }
  if (parsed === null) {
    throw new ApiRequestError('Server returned an empty response.', res.status);
  }
  return parsed as T;
}

async function fetchTurnApiWithCascade<T>(
  buildBody: (modelIndex: number) => Record<string, unknown>
): Promise<T> {
  let lastError: unknown;

  for (let modelIndex = 0; modelIndex < TEXT_MODEL_CASCADE_COUNT; modelIndex++) {
    try {
      const res = await fetch('/api/rpg/turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildBody(modelIndex)),
      });
      return await parseApiJson<T>(res);
    } catch (err) {
      lastError = err;
      if (err instanceof ApiRequestError && (err.status === 400 || err.status === 403)) {
        throw err;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Unable to reach narrative engine.');
}

interface SavedSession {
  gameState: GameState;
  turns: TurnEntry[];
}

interface PendingTurnRequest {
  state: GameState;
  recentTurns: TurnEntry[];
  actionText?: string;
  isOpeningTurn?: boolean;
  advanceToBook?: { book_number: number; book_title: string } | null;
}

export default function App() {
  const {
    user,
    authReady,
    isSigningIn,
    authError,
    profile,
    chronicles,
    signInWithGoogle,
    signOutUser,
  } = useFirebase();

  const [activeView, setActiveView] = useState<AppView>('chronicle');
  const [selectedHero, setSelectedHero] = useState<HeroId>('Quentin');
  const [selectedBook, setSelectedBook] = useState<BookNumber>(1);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [turns, setTurns] = useState<TurnEntry[]>([]);
  const [activeChronicleId, setActiveChronicleId] = useState<string | null>(null);
  const [hasSavedSession, setHasSavedSession] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isHydratingChoices, setIsHydratingChoices] = useState(false);
  const [isSavingToCloud, setIsSavingToCloud] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRequest, setLastRequest] = useState<PendingTurnRequest | null>(null);
  const [pendingImport, setPendingImport] = useState<ParsedCheckpoint | null>(null);
  const [fatalSyncError, setFatalSyncError] = useState<Error | null>(null);

  const autoRestoredRef = useRef(false);

  if (fatalSyncError) {
    throw fatalSyncError;
  }

  const isCloudVerified = Boolean(authReady && user && user.emailVerified);
  const activeChronicle = chronicles.find((c) => c.id === activeChronicleId) ?? null;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedSession;
        if (parsed?.gameState?.meta && Array.isArray(parsed.turns) && parsed.turns.length > 0) {
          setHasSavedSession(true);
        }
      }
    } catch {
      // Ignore corrupt storage
    }
  }, []);

  // Auto-restore the user's active cloud chronicle once auth + profile + chronicles are ready
  useEffect(() => {
    if (!isCloudVerified) {
      autoRestoredRef.current = false;
      return;
    }

    if (autoRestoredRef.current || activeChronicleId || gameState || turns.length > 0) {
      return;
    }

    const targetId = profile?.activeChronicleId;
    if (targetId && chronicles.length > 0) {
      const match = chronicles.find((c) => c.id === targetId);
      if (match) {
        autoRestoredRef.current = true;
        setActiveChronicleId(match.id);
        setGameState(match.gameState);
        setSelectedHero(match.gameState.meta.pov_hero_id);
        setSelectedBook(match.gameState.meta.book_number);
      }
    }
  }, [isCloudVerified, profile?.activeChronicleId, chronicles, activeChronicleId, gameState, turns.length]);

  // Subscribe to Firestore turns subcollection for the active cloud chronicle
  useEffect(() => {
    if (!isCloudVerified || !user || !activeChronicleId) {
      return;
    }

    const unsubscribe = subscribeChronicleTurns(
      user.uid,
      activeChronicleId,
      (cloudTurns) => {
        if (cloudTurns.length > 0) {
          setTurns(cloudTurns);
          const latestState = cloudTurns[cloudTurns.length - 1].state;
          setGameState(latestState);
          setSelectedHero(latestState.meta.pov_hero_id);
          setSelectedBook(latestState.meta.book_number);
          persistSession(latestState, cloudTurns);
        }
      },
      (err) => {
        setFatalSyncError(err);
      }
    );

    return () => unsubscribe();
  }, [isCloudVerified, user, activeChronicleId]);

  const readSavedSession = (): SavedSession | null => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as SavedSession;
      if (parsed?.gameState?.meta && Array.isArray(parsed.turns) && parsed.turns.length > 0) {
        return parsed;
      }
    } catch {
      // Ignore corrupt storage
    }
    return null;
  };

  const persistSession = (nextState: GameState, nextTurns: TurnEntry[]) => {
    try {
      const payload: SavedSession = { gameState: nextState, turns: nextTurns };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setHasSavedSession(true);
    } catch {
      // Ignore storage quota errors
    }
  };

  const executeTurnRequest = async (req: PendingTurnRequest, replaceExistingTurns = false) => {
    setIsLoading(true);
    setError(null);
    setLastRequest(req);

    try {
      const promptTurns = req.recentTurns.slice(-3).map((t) => ({
        turn_number: t.turn_number,
        player_action: t.player_action,
        narrative_paragraphs: t.narrative_paragraphs,
      }));

      const turnPayload = await fetchTurnApiWithCascade<TurnResponsePayload>((modelIndex) => ({
        state: req.state,
        recentTurns: promptTurns,
        actionText: req.actionText,
        isOpeningTurn: req.isOpeningTurn,
        advanceToBook: req.advanceToBook ?? null,
        modelIndex,
      }));
      const newTurn: TurnEntry = {
        ...turnPayload,
        id: `turn-${turnPayload.state.meta.turn_count}-${Date.now()}`,
        turn_number: turnPayload.state.meta.turn_count,
        player_action: req.actionText,
      };

      const updatedTurns = replaceExistingTurns
        ? [newTurn]
        : [...req.recentTurns, newTurn];

      setGameState(turnPayload.state);
      setTurns(updatedTurns);
      setActiveView('chronicle');
      persistSession(turnPayload.state, updatedTurns);

      if (isCloudVerified && user) {
        if (replaceExistingTurns || !activeChronicleId) {
          const newId = await createCloudChronicle(user.uid, turnPayload.state, updatedTurns);
          autoRestoredRef.current = true;
          setActiveChronicleId(newId);
        } else {
          await appendCloudTurn(
            user.uid,
            activeChronicleId,
            turnPayload.state,
            newTurn,
            activeChronicle?.endingReached ?? null
          );
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach narrative engine.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const hydrateMissingChoices = async (
    restoredState: GameState,
    restoredTurns: TurnEntry[],
    targetChronicleId: string | null
  ) => {
    setIsHydratingChoices(true);
    setError(null);
    try {
      const promptTurns = restoredTurns.slice(-3).map((t) => ({
        turn_number: t.turn_number,
        player_action: t.player_action,
        narrative_paragraphs: t.narrative_paragraphs,
      }));

      const data = await fetchTurnApiWithCascade<{
        choices?: ChoiceOption[];
        ending_reached?: string | null;
        book_transition_hint?: string | null;
      }>((modelIndex) => ({
        state: restoredState,
        recentTurns: promptTurns,
        hydrateChoicesOnly: true,
        modelIndex,
      }));

      const choices = data.choices ?? [];
      const endingReached = data.ending_reached ?? null;
      const transitionHint = data.book_transition_hint ?? null;
      const lastTurn = restoredTurns[restoredTurns.length - 1];

      const hydratedTurns = restoredTurns.map((t, idx) =>
        idx === restoredTurns.length - 1
          ? {
              ...t,
              choices,
              ending_reached: endingReached ?? t.ending_reached,
              book_transition_hint: transitionHint ?? t.book_transition_hint,
            }
          : t
      );

      setTurns(hydratedTurns);
      persistSession(restoredState, hydratedTurns);

      if (isCloudVerified && user && targetChronicleId && lastTurn) {
        await hydrateCloudTurnChoices(
          user.uid,
          targetChronicleId,
          lastTurn.turn_number,
          choices,
          endingReached ?? lastTurn.ending_reached,
          transitionHint ?? lastTurn.book_transition_hint
        );
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not regenerate choices for restored checkpoint.';
      setError(msg);
    } finally {
      setIsHydratingChoices(false);
    }
  };

  const handleStartGame = (heroId: HeroId, bookNumber: BookNumber) => {
    setSelectedHero(heroId);
    setSelectedBook(bookNumber);
    const initialState = createInitialGameState(heroId, bookNumber);
    executeTurnRequest(
      {
        state: initialState,
        recentTurns: [],
        isOpeningTurn: true,
      },
      true
    );
  };

  const handleResumeSaved = () => {
    const saved = readSavedSession();
    if (!saved) {
      setError('Saved chronicle could not be restored.');
      return;
    }
    setActiveChronicleId(null);
    setGameState(saved.gameState);
    setSelectedHero(saved.gameState.meta.pov_hero_id);
    setSelectedBook(saved.gameState.meta.book_number);
    setTurns(saved.turns);
    setActiveView('chronicle');
    setError(null);
  };

  const handleResumeCloudChronicle = async (chronicle: ChronicleSummaryDoc) => {
    setError(null);
    autoRestoredRef.current = true;
    setActiveChronicleId(chronicle.id);
    setGameState(chronicle.gameState);
    setSelectedHero(chronicle.gameState.meta.pov_hero_id);
    setSelectedBook(chronicle.gameState.meta.book_number);
    setActiveView('chronicle');
    if (isCloudVerified && user) {
      await setActiveCloudChronicle(user.uid, chronicle.id);
    }
  };

  const handleDeleteCloudChronicle = async (chronicleId: string) => {
    if (!isCloudVerified || !user) return;
    setError(null);
    try {
      await deleteCloudChronicle(
        user.uid,
        chronicleId,
        profile?.activeChronicleId ?? activeChronicleId
      );
      if (activeChronicleId === chronicleId) {
        setActiveChronicleId(null);
        setGameState(null);
        setTurns([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete cloud chronicle.');
    }
  };

  const handleSaveToCloud = async () => {
    if (!isCloudVerified || !user || !gameState || turns.length === 0 || isSavingToCloud) {
      return;
    }
    setIsSavingToCloud(true);
    setError(null);
    try {
      const newId = await createCloudChronicle(user.uid, gameState, turns);
      autoRestoredRef.current = true;
      setActiveChronicleId(newId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save chronicle to Firestore.');
    } finally {
      setIsSavingToCloud(false);
    }
  };

  const handleImportFile = async (file: File) => {
    setError(null);
    try {
      const text = await file.text();
      const parsed = parseCheckpointFile(file.name, text);
      setPendingImport(parsed);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to parse uploaded checkpoint file.';
      setError(msg);
    }
  };

  const existingForComparison: SavedSession | null =
    gameState && turns.length > 0 ? { gameState, turns } : readSavedSession();

  const comparison = pendingImport
    ? buildCheckpointComparison(existingForComparison, pendingImport)
    : null;

  const applyImportedSession = async (
    nextState: GameState,
    nextTurns: TurnEntry[],
    needsChoiceHydration: boolean,
    mode: 'replace' | 'merge',
    existingTurnNumbers: Set<number> = new Set()
  ) => {
    setPendingImport(null);
    setGameState(nextState);
    setSelectedHero(nextState.meta.pov_hero_id);
    setSelectedBook(nextState.meta.book_number);
    setTurns(nextTurns);
    setError(null);
    setActiveView('chronicle');
    persistSession(nextState, nextTurns);

    let targetChronicleId = activeChronicleId;
    if (isCloudVerified && user) {
      try {
        const netNewTurns = nextTurns.filter((t) => !existingTurnNumbers.has(t.turn_number));
        if (mode === 'merge' && activeChronicleId && netNewTurns.length > 0) {
          await mergeCloudTurns(
            user.uid,
            activeChronicleId,
            nextState,
            netNewTurns,
            activeChronicle?.endingReached ?? null
          );
        } else if (mode === 'replace') {
          targetChronicleId = await createCloudChronicle(user.uid, nextState, nextTurns);
          autoRestoredRef.current = true;
          setActiveChronicleId(targetChronicleId);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Cloud sync failed for imported checkpoint.');
      }
    }

    if (needsChoiceHydration) {
      await hydrateMissingChoices(nextState, nextTurns, targetChronicleId);
    }
  };

  const handleConfirmReplace = () => {
    if (!pendingImport) return;
    void applyImportedSession(
      pendingImport.gameState,
      pendingImport.turns,
      !pendingImport.hasSavedChoices,
      'replace'
    );
  };

  const handleConfirmMerge = () => {
    if (!pendingImport || !comparison?.mergedState || !comparison.mergedTurns) return;
    const lastTurn = comparison.mergedTurns[comparison.mergedTurns.length - 1];
    const needsHydration = !lastTurn || lastTurn.choices.length === 0;
    const existingNums = new Set(
      (existingForComparison?.turns ?? []).map((t) => t.turn_number)
    );
    void applyImportedSession(
      comparison.mergedState,
      comparison.mergedTurns,
      needsHydration,
      'merge',
      existingNums
    );
  };

  const handleSelectChoice = (actionText: string) => {
    if (!gameState || isLoading || isHydratingChoices) return;
    executeTurnRequest({
      state: gameState,
      recentTurns: turns,
      actionText,
      isOpeningTurn: false,
    });
  };

  const handleAdvanceBook = (nextBookNumber: BookNumber) => {
    if (!gameState || isLoading || isHydratingChoices) return;
    const book = BOOKS.find((b) => b.number === nextBookNumber);
    if (!book) return;
    executeTurnRequest({
      state: gameState,
      recentTurns: turns,
      actionText: `Advance to Book ${book.number}: ${book.title}`,
      advanceToBook: { book_number: book.number, book_title: book.title },
    });
  };

  const handleRetryLast = () => {
    if (isLoading || isHydratingChoices) return;
    if (lastRequest) {
      executeTurnRequest(
        lastRequest,
        lastRequest.isOpeningTurn === true && turns.length === 0
      );
      return;
    }
    if (gameState && turns.length > 0 && turns[turns.length - 1].choices.length === 0) {
      void hydrateMissingChoices(gameState, turns, activeChronicleId);
    }
  };

  const handleResetSession = () => {
    autoRestoredRef.current = true;
    setActiveChronicleId(null);
    setGameState(null);
    setTurns([]);
    setError(null);
    setLastRequest(null);
    setActiveView('chronicle');
    if (isCloudVerified && user) {
      void setActiveCloudChronicle(user.uid, null);
    }
  };

  const handleSignOut = async () => {
    autoRestoredRef.current = false;
    if (activeChronicleId) {
      setActiveChronicleId(null);
      setGameState(null);
      setTurns([]);
    }
    await signOutUser();
  };

  const downloadTextFile = (filename: string, content: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportMarkdown = () => {
    if (!gameState || turns.length === 0) return;
    const markdown = serializeMarkdownCheckpoint(gameState, turns);
    downloadTextFile(
      `horizon-watch-book-${gameState.meta.book_number}.md`,
      markdown,
      'text/markdown;charset=utf-8'
    );
  };

  const handleExportJson = () => {
    if (!gameState || turns.length === 0) return;
    const json = serializeJsonCheckpoint(gameState, turns);
    downloadTextFile(
      `horizon-watch-checkpoint-book-${gameState.meta.book_number}.json`,
      json,
      'application/json;charset=utf-8'
    );
  };

  const hasActiveSession = Boolean(gameState && turns.length > 0);
  const displayError = error || authError;
  const userDisplayName = isCloudVerified
    ? profile?.displayName || user?.displayName || user?.email?.split('@')[0] || 'Operative'
    : null;

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#07090E] text-slate-100 overflow-x-clip">
      <TopBar
        activeView={activeView}
        onNavigate={setActiveView}
        hasActiveSession={hasActiveSession}
        onResetSession={handleResetSession}
        onExportChronicle={handleExportMarkdown}
        userDisplayName={userDisplayName}
        authReady={authReady}
        isSigningIn={isSigningIn}
        onSignIn={signInWithGoogle}
        onSignOut={handleSignOut}
      />

      {activeView === 'chronicle' && !hasActiveSession && (
        <InitializationView
          selectedHero={selectedHero}
          onSelectHero={setSelectedHero}
          selectedBook={selectedBook}
          onSelectBook={setSelectedBook}
          onStartGame={handleStartGame}
          hasSavedSession={hasSavedSession}
          onResumeSaved={handleResumeSaved}
          onImportFile={handleImportFile}
          isLoading={isLoading}
          error={displayError}
          userSignedIn={isCloudVerified}
          userDisplayName={userDisplayName}
          cloudChronicles={chronicles}
          onResumeCloudChronicle={handleResumeCloudChronicle}
          onDeleteCloudChronicle={handleDeleteCloudChronicle}
          onSignIn={signInWithGoogle}
          isSigningIn={isSigningIn}
        />
      )}

      {activeView === 'chronicle' && hasActiveSession && gameState && (
        <div className="flex-1 flex flex-col lg:flex-row min-h-0 max-w-[1440px] w-full mx-auto border-x border-slate-800/50">
          <TelemetrySidebar gameState={gameState} />
          <ChronicleConsole
            turns={turns}
            gameState={gameState}
            isLoading={isLoading}
            isHydratingChoices={isHydratingChoices}
            error={displayError}
            isCloudSynced={Boolean(isCloudVerified && activeChronicleId)}
            canSaveToCloud={Boolean(isCloudVerified && !activeChronicleId)}
            isSavingToCloud={isSavingToCloud}
            onSaveToCloud={handleSaveToCloud}
            onSelectChoice={handleSelectChoice}
            onAdvanceBook={handleAdvanceBook}
            onRetryLast={handleRetryLast}
            onExportMarkdown={handleExportMarkdown}
            onExportJson={handleExportJson}
            onImportFile={handleImportFile}
            onResetSession={handleResetSession}
          />
        </div>
      )}

      {activeView === 'telemetry' && <TelemetryDetailView gameState={gameState} />}

      {activeView === 'dossier' && <DossierView gameState={gameState} />}

      {activeView === 'heptalogy' && (
        <HeptalogyIndexView
          gameState={gameState}
          selectedHero={selectedHero}
          onSelectHero={setSelectedHero}
          selectedBook={selectedBook}
          onSelectBook={setSelectedBook}
          onJumpToBook={handleStartGame}
          isLoading={isLoading}
        />
      )}

      {pendingImport && comparison && (
        <CompareCheckpointModal
          incoming={pendingImport}
          existing={existingForComparison}
          comparison={comparison}
          onConfirmReplace={handleConfirmReplace}
          onConfirmMerge={handleConfirmMerge}
          onCancel={() => setPendingImport(null)}
        />
      )}
    </div>
  );
}
