export function speak(word: string, lang: string = 'en-US'): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!('speechSynthesis' in window)) {
      reject(new Error('浏览器不支持语音合成'))
      return
    }

    const synth = window.speechSynthesis
    
    if (synth.speaking) {
      synth.cancel()
    }

    const utterance = new SpeechSynthesisUtterance(word)
    utterance.lang = lang
    utterance.rate = 0.8
    utterance.pitch = 1
    utterance.volume = 1

    const voices = synth.getVoices()
    const englishVoice = voices.find(voice => 
      voice.lang.includes('en-US') || 
      voice.lang.includes('en-GB') || 
      voice.lang.startsWith('en')
    )
    
    if (englishVoice) {
      utterance.voice = englishVoice
    }

    utterance.onend = () => {
      resolve()
    }

    utterance.onerror = (event) => {
      reject(new Error(`语音合成错误: ${event.error}`))
    }

    synth.speak(utterance)
  })
}

export function speakWord(word: string): void {
  speak(word, 'en-US').catch((error) => {
    console.warn('语音播放失败:', error.message)
  })
}

export function initSpeechSynthesis(): void {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.getVoices()
    
    if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices()
      }
    }
  }
}
