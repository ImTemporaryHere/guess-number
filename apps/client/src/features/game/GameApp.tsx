import { useState, useEffect } from 'react';
import {
  useUsersControllerGetUsersQuery,
  useGameSessionControllerGetActiveGameSessionQuery,
  useGameSessionControllerCreateGameSessionMutation,
  useGameSessionControllerJoinGameSessionMutation,
  useGameSessionControllerMakeGuessMutation,
  useGameSessionControllerGetLeaderboardQuery,
  UserDto,
  UserGameSessionDto,
} from '../../generated/api';
import { Login } from '../auth/Login';
import './GameApp.css';

export function GameApp() {
  const [currentUser, setCurrentUser] = useState<{
    id: string;
    name: string;
    email: string;
  } | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [gameSessionId, setGameSessionId] = useState<string | null>(null);
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState<{
    result: 'HIGHER' | 'LOWER' | 'CORRECT';
    attempts: number;
  } | null>(null);
  const [hasJoined, setHasJoined] = useState(false);

  // Check for existing token on mount
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      // Token exists, user is authenticated
      setIsAuthenticated(true);
      // TODO: Optionally verify token with /api/auth/me
    }
  }, []);

  // Queries
  const { data: users } = useUsersControllerGetUsersQuery();
  const { data: activeGame, refetch: refetchActiveGame } =
    useGameSessionControllerGetActiveGameSessionQuery(undefined, {
      pollingInterval: 3000,
      skip: !isAuthenticated,
    });
  const { data: leaderboard, refetch: refetchLeaderboard } =
    useGameSessionControllerGetLeaderboardQuery(
      { id: gameSessionId! },
      { skip: !gameSessionId, pollingInterval: 3000 }
    );

  // Mutations
  const [createGameSession] = useGameSessionControllerCreateGameSessionMutation();
  const [joinGameSession] = useGameSessionControllerJoinGameSessionMutation();
  const [makeGuess] = useGameSessionControllerMakeGuessMutation();

  // Auto-select active game
  useEffect(() => {
    if (activeGame && activeGame.status === 'ACTIVE') {
      setGameSessionId(activeGame.id);
    }
  }, [activeGame]);

  const handleLoginSuccess = (
    token: string,
    user: { id: string; name: string; email: string }
  ) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    setCurrentUser(null);
    setIsAuthenticated(false);
    setHasJoined(false);
    setFeedback(null);
    setGameSessionId(null);
  };

  const handleCreateGame = async () => {
    try {
      const result = await createGameSession().unwrap();
      setGameSessionId(result.id!);
      await refetchActiveGame();
      setHasJoined(false);
      setFeedback(null);
    } catch (error) {
      console.error('Failed to create game:', error);
      alert('Failed to create game. Please try again.');
    }
  };

  const handleJoinGame = async () => {
    if (!gameSessionId) return;

    try {
      await joinGameSession({
        id: gameSessionId,
      }).unwrap();
      setHasJoined(true);
      setFeedback(null);
      await refetchLeaderboard();
    } catch (error: any) {
      console.error('Failed to join game:', error);
      if (error?.status === 409) {
        setHasJoined(true);
      } else {
        alert('Failed to join game. Please try again.');
      }
    }
  };

  const handleMakeGuess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gameSessionId || !guess) return;

    const guessNum = parseInt(guess);
    if (isNaN(guessNum) || guessNum < 1 || guessNum > 100) {
      alert('Please enter a number between 1 and 100');
      return;
    }

    try {
      const result = await makeGuess({
        id: gameSessionId,
        makeGuessRequestDto: { guess: guessNum },
      }).unwrap();

      setFeedback({ result: result.result, attempts: result.attempts });
      setGuess('');
      await refetchLeaderboard();
      await refetchActiveGame();
    } catch (error) {
      console.error('Failed to make guess:', error);
      alert('Failed to make guess. Please try again.');
    }
  };

  const myStats = leaderboard?.find((s) => s.userId === currentUser?.id);

  return (
    <div className="game-app">
      <header className="game-header">
        <h1>🎯 Guess the Number</h1>
        <p>Guess a number between 1 and 100</p>
      </header>

      <div className="game-container">
        {/* Login Screen */}
        {!isAuthenticated ? (
          <Login onLoginSuccess={handleLoginSuccess} />
        ) : (
          <>
            <div className="user-info">
              <div className="user-badge">
                <span className="user-icon">👤</span>
                <div>
                  <div className="user-name">{currentUser.name}</div>
                  <div className="user-email">{currentUser.email}</div>
                </div>
              </div>
              <button
                className="btn btn-secondary btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>

            {/* Two Column Layout - Always visible when user is selected */}
            <div className="game-layout">
              {/* Left Column - Leaderboard (Always visible) */}
              <div className="game-column leaderboard-column">
                {leaderboard && leaderboard.length > 0 ? (
                  <div className="game-section">
                    <Leaderboard
                      leaderboard={leaderboard}
                      users={users || []}
                      currentUserId={currentUser.id}
                    />
                  </div>
                ) : (
                  <div className="game-section">
                    <div className="empty-leaderboard">
                      <div className="empty-icon-small">🏆</div>
                      <h3>Leaderboard</h3>
                      <p>No players yet. Join a game to start!</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column - Game State */}
              <div className="game-column gameplay-column">
                {!activeGame || activeGame.status === 'COMPLETED' ? (
                  <div className="game-section">
                    <div className="empty-state">
                      <div className="empty-icon">🎮</div>
                      <h2>No Active Game</h2>
                      <p>Start a new game to begin playing!</p>
                      <button className="btn btn-primary btn-lg" onClick={handleCreateGame}>
                        Start New Game
                      </button>
                    </div>
                  </div>
                ) : !hasJoined ? (
                  <div className="game-section">
                    <div className="game-info">
                      <h2>Active Game Found!</h2>
                      <p>Join the game to start guessing</p>
                      <div className="game-details">
                        <div className="detail-item">
                          <span className="label">Range:</span>
                          <span className="value">
                            {activeGame.minNumber} - {activeGame.maxNumber}
                          </span>
                        </div>
                        <div className="detail-item">
                          <span className="label">Status:</span>
                          <span className="value status-active">{activeGame.status}</span>
                        </div>
                      </div>
                    </div>
                    <button className="btn btn-primary btn-lg" onClick={handleJoinGame}>
                      Join Game
                    </button>
                  </div>
                ) : (
                  <div className="game-section">
                    <div className="game-play">
                      <h2>Make Your Guess</h2>
                      <form onSubmit={handleMakeGuess} className="guess-form">
                        <input
                          type="number"
                          className="guess-input"
                          placeholder="Enter a number (1-100)"
                          value={guess}
                          onChange={(e) => setGuess(e.target.value)}
                          min="1"
                          max="100"
                          autoFocus
                        />
                        <button type="submit" className="btn btn-primary btn-lg">
                          Submit Guess
                        </button>
                      </form>

                      {feedback && (
                        <div className={`feedback feedback-${feedback.result.toLowerCase()}`}>
                          {feedback.result === 'CORRECT' ? (
                            <>
                              <div className="feedback-icon">🎉</div>
                              <h3>Congratulations!</h3>
                              <p>You guessed the number in {feedback.attempts} attempts!</p>
                            </>
                          ) : (
                            <>
                              <div className="feedback-icon">
                                {feedback.result === 'HIGHER' ? '⬆️' : '⬇️'}
                              </div>
                              <h3>The number is {feedback.result}</h3>
                              <p>Attempts: {feedback.attempts}</p>
                            </>
                          )}
                        </div>
                      )}

                      {myStats && (
                        <div className="my-stats">
                          <h3>Your Stats</h3>
                          <div className="stats-grid">
                            <div className="stat-card">
                              <div className="stat-value">{myStats.attempts}</div>
                              <div className="stat-label">Attempts</div>
                            </div>
                            <div className="stat-card">
                              <div className="stat-value status-badge">
                                {myStats.status}
                              </div>
                              <div className="stat-label">Status</div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// Leaderboard Component
function Leaderboard({
  leaderboard,
  users,
  currentUserId,
}: {
  leaderboard: UserGameSessionDto[];
  users: UserDto[];
  currentUserId: string | null;
}) {
  const sortedLeaderboard = [...leaderboard].sort((a, b) => {
    // Winners first
    if (a.status === 'WON' && b.status !== 'WON') return -1;
    if (a.status !== 'WON' && b.status === 'WON') return 1;
    // Then by attempts
    return a.attempts - b.attempts;
  });

  const getUserName = (userId: string) => {
    return users.find((u) => u.id === userId)?.name || 'Unknown User';
  };

  return (
    <div className="leaderboard">
      <h2>🏆 Leaderboard</h2>
      <div className="leaderboard-table">
        <div className="leaderboard-header">
          <div className="col-rank">Rank</div>
          <div className="col-player">Player</div>
          <div className="col-attempts">Attempts</div>
          <div className="col-status">Status</div>
        </div>
        {sortedLeaderboard.map((entry, index) => (
          <div
            key={entry.id}
            className={`leaderboard-row ${
              entry.userId === currentUserId ? 'current-user' : ''
            }`}
          >
            <div className="col-rank">
              {index === 0 && entry.status === 'WON' ? '🥇' : `#${index + 1}`}
            </div>
            <div className="col-player">
              {getUserName(entry.userId)}
              {entry.userId === currentUserId && (
                <span className="you-badge">You</span>
              )}
            </div>
            <div className="col-attempts">{entry.attempts}</div>
            <div className="col-status">
              <span className={`status-badge status-${entry.status.toLowerCase()}`}>
                {entry.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
