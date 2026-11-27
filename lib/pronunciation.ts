export type YoudaoVoiceType = 1 | 2

export function getYoudaoVoiceUrl(word: string, type: YoudaoVoiceType) {
  return `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(word.trim())}&type=${type}`
}
