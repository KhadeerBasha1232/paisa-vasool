const KEY = "paisa-vasool-pending-score"

/** The last game a guest finished, so they can sign up and put it on the leaderboard. */
export const pendingScore = {
  keep: (gameId: string) => sessionStorage.setItem(KEY, gameId),
  take: () => {
    const gameId = sessionStorage.getItem(KEY)
    sessionStorage.removeItem(KEY)
    return gameId
  },
}
