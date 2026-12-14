import { Capacitor } from '@capacitor/core'
import { Haptics, ImpactStyle } from '@capacitor/haptics'

export async function triggerLightHaptic(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return
  try {
    await Haptics.impact({ style: ImpactStyle.Light })
  } catch {
    // Ignore on devices without vibrator support
  }
}

export async function triggerMediumHaptic(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return
  try {
    await Haptics.impact({ style: ImpactStyle.Medium })
  } catch {
    // Ignore on devices without vibrator support
  }
}

export async function triggerSelectionHaptic(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return
  try {
    await Haptics.selectionChanged()
  } catch {
    // Ignore on devices without vibrator support
  }
}
