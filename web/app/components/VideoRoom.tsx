'use client'

import React, { useEffect, useRef } from 'react'

const VideoRoom = ({ roomId }: { roomId: string }) => {
  const zpRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const isJoiningRef = useRef(false)
  const activeRoomRef = useRef<string | null>(null)

  useEffect(() => {
    let cancelled = false

    const start = async () => {
      if (!containerRef.current) return
      if (isJoiningRef.current) return
      if (activeRoomRef.current === roomId && zpRef.current) return

      isJoiningRef.current = true

      try {
        const zegoModule = await import('@zegocloud/zego-uikit-prebuilt')
        if (cancelled) return

        const ZegoUIKitPrebuilt =
          (zegoModule as any).ZegoUIKitPrebuilt ??
          (zegoModule as any).default?.ZegoUIKitPrebuilt ??
          (zegoModule as any).default

        if (!ZegoUIKitPrebuilt?.generateKitTokenForTest) {
          console.error('ZEGO SDK failed to load correctly. Check package installation and import compatibility.')
          return
        }

        const appId = Number(process.env.NEXT_PUBLIC_ZEGO_APP_ID)
        const serverSecret =
          process.env.NEXT_PUBLIC_ZEGO_SERVER_SECRET ?? process.env.NEXT_PUBLIC_ZEGO_SERVER_ID

        if (!Number.isFinite(appId) || !serverSecret) {
          console.error(
            'Missing or invalid ZEGO env vars: NEXT_PUBLIC_ZEGO_APP_ID and NEXT_PUBLIC_ZEGO_SERVER_SECRET (or NEXT_PUBLIC_ZEGO_SERVER_ID)'
          )
          return
        }

        if (zpRef.current) {
          try {
            zpRef.current.leaveRoom()
            zpRef.current.destroy()
          } catch {
            // ignore cleanup race during strict-mode re-renders
          } finally {
            zpRef.current = null
          }
        }

        const userId = crypto.randomUUID()

        const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(
          appId,
          serverSecret,
          roomId,
          userId,
          'stranger'
        )

        const zp = ZegoUIKitPrebuilt.create(kitToken)
        if (cancelled) {
          try {
            zp.leaveRoom()
            zp.destroy()
          } catch {
            // ignore cleanup race during strict-mode re-renders
          }
          return
        }

        zpRef.current = zp
        activeRoomRef.current = roomId

        zp.joinRoom({
          container: containerRef.current,
          autoHideFooter: false,
          showMyCameraToggleButton: true,
          showMyMicrophoneToggleButton: true,
          showAudioVideoSettingsButton: true,
          showTextChat: true,
          showUserList: true,
          showRoomDetailsButton: true,
          showMoreButton: true,
          scenario: {
            mode: ZegoUIKitPrebuilt.OneONoneCall,
          },
          showPreJoinView: false,
          maxUsers: 2,
        })
      } catch (err) {
        console.error('Failed to start ZEGO room:', err)
      } finally {
        isJoiningRef.current = false
      }
    }

    start()

    return () => {
      cancelled = true

      if (zpRef.current) {
        try {
          zpRef.current.leaveRoom()
          zpRef.current.destroy()
        } catch (err) {
          console.error('Cleanup error:', err)
        } finally {
          zpRef.current = null
          activeRoomRef.current = null
        }
      }

      isJoiningRef.current = false
    }
  }, [roomId])

  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-950 via-black to-zinc-900 p-4 sm:p-6">
      <div
        ref={containerRef}
        className="w-full h-full max-w-6xl max-h-[900px] rounded-3xl overflow-hidden border border-white/10 shadow-2xl bg-black"
      />
    </div>
  )
}

export default VideoRoom