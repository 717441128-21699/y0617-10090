import { WebSocketServer, WebSocket } from 'ws'
import type { Server } from 'http'

const sessionViewers = new Map<string, Set<WebSocket>>()

function broadcastToSession(sessionId: string, message: object) {
  const viewers = sessionViewers.get(sessionId)
  if (!viewers) return

  const data = JSON.stringify(message)
  viewers.forEach(ws => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(data)
    }
  })
}

export function setupWebSocket(server: Server) {
  const wss = new WebSocketServer({ server, path: '/ws' })

  wss.on('connection', (ws) => {
    let currentSession: string | null = null

    ws.on('message', (raw) => {
      let msg: any
      try {
        msg = JSON.parse(raw.toString())
      } catch {
        return
      }

      switch (msg.type) {
        case 'join_live': {
          const { sessionId } = msg
          if (!sessionId) return

          if (currentSession) {
            const prev = sessionViewers.get(currentSession)
            if (prev) {
              prev.delete(ws)
              broadcastToSession(currentSession, {
                type: 'viewer_count',
                sessionId: currentSession,
                count: prev.size,
              })
            }
          }

          currentSession = sessionId
          if (!sessionViewers.has(sessionId)) {
            sessionViewers.set(sessionId, new Set())
          }
          sessionViewers.get(sessionId)!.add(ws)

          broadcastToSession(sessionId, {
            type: 'viewer_count',
            sessionId,
            count: sessionViewers.get(sessionId)!.size,
          })
          break
        }

        case 'new_question': {
          const { sessionId, question } = msg
          if (sessionId) {
            broadcastToSession(sessionId, { type: 'new_question', sessionId, question })
          }
          break
        }

        case 'highlight_question': {
          const { sessionId, questionId } = msg
          if (sessionId) {
            broadcastToSession(sessionId, { type: 'highlight_question', sessionId, questionId })
          }
          break
        }

        case 'answer_question': {
          const { sessionId, questionId } = msg
          if (sessionId) {
            broadcastToSession(sessionId, { type: 'answer_question', sessionId, questionId })
          }
          break
        }

        case 'new_comment': {
          const { sessionId, comment } = msg
          if (sessionId) {
            broadcastToSession(sessionId, { type: 'new_comment', sessionId, comment })
          }
          break
        }

        case 'quiz_trigger': {
          const { sessionId, quiz } = msg
          if (sessionId) {
            broadcastToSession(sessionId, { type: 'quiz_trigger', sessionId, quiz })
          }
          break
        }

        case 'live_ended': {
          const { sessionId } = msg
          if (sessionId) {
            broadcastToSession(sessionId, { type: 'live_ended', sessionId })
          }
          break
        }
      }
    })

    ws.on('close', () => {
      if (currentSession) {
        const viewers = sessionViewers.get(currentSession)
        if (viewers) {
          viewers.delete(ws)
          broadcastToSession(currentSession, {
            type: 'viewer_count',
            sessionId: currentSession,
            count: viewers.size,
          })

          if (viewers.size === 0) {
            sessionViewers.delete(currentSession)
          }
        }
      }
    })
  })

  return wss
}

export { broadcastToSession }
