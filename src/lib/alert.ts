let context: AudioContext | null = null

/** Panggil dari ketukan pengguna, supaya peramban mengizinkan bunyi nanti. */
export function primeAudio() {
  try {
    context ??= new AudioContext()
    void context.resume()
  } catch {
    context = null
  }
}

export function signalRestDone() {
  if (navigator.userActivation?.hasBeenActive ?? true) navigator.vibrate?.([200, 100, 200])
  if (!context) return
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.frequency.value = 880
  gain.gain.value = 0.15
  oscillator.connect(gain).connect(context.destination)
  oscillator.start()
  oscillator.stop(context.currentTime + 0.35)
}
