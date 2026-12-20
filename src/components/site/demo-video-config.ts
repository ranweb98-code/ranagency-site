// The founder's walkthrough video: Ran on a call, with a screen recording of
// the CRM and the call log in the same clip. Drop the file in
// public/videos/demo/ and fill this in to switch it on. While it is `null`
// the "ככה זה נשמע" section keeps its animated phone, so the live site never
// shows an empty frame.

export interface DemoVideoSource {
  /** Path under /public, e.g. "/videos/demo/ran-walkthrough.mp4". */
  src: string
  /** Optional still shown before play, e.g. "/videos/demo/ran-walkthrough.jpg". */
  poster?: string
  /** "landscape" is 16:9 (screen recording); "portrait" is 9:16 (phone clip). */
  orientation: "landscape" | "portrait"
  /** Small chip on the frame. */
  label: string
}

export const DEMO_VIDEO: DemoVideoSource | null = null
