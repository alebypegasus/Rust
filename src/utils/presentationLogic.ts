export interface NarrationSlideInput {
  title: string;
  subtitle: string;
  narrationScript: string;
  analogyText: string;
}

export function clampSlideIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(total - 1, Math.floor(index)));
}

export function computePresentationProgress(index: number, total: number): number {
  if (total <= 0) return 0;
  const safeIdx = clampSlideIndex(index, total);
  return Math.round(((safeIdx + 1) / total) * 100);
}

export function buildSlideNarrationPrompt(
  slide: NarrationSlideInput,
  slideNumber: number,
  totalSlides: number
): string {
  return [
    `Você é o narrador ao vivo da apresentação de seminário de um aluno sobre a linguagem de programação Rust para a turma e o professor.`,
    `Fale em português do Brasil de forma natural, envolvente, clara, entusiasmada e didática (como um excelente apresentador de tecnologia em sala de aula).`,
    `Slide ${slideNumber} de ${totalSlides}: "${slide.title}" — ${slide.subtitle}.`,
    `Apresente o conteúdo abaixo de maneira fluida, sem ler símbolos estranhos nem dizer "abre aspas" ou "asterisco", mantendo um ritmo agradável de 18 a 30 segundos:`,
    slide.narrationScript,
    `Analogia de apoio: ${slide.analogyText}`,
    slideNumber === totalSlides
      ? `Encerre convidando o professor e a turma a clicarem no botão para abrir o sistema completo RustLab e explorar, jogar e programar na prática.`
      : `Conclua em uma frase curta preparando a transição para o próximo slide.`,
  ].join('\n');
}

export function decodePcm16Base64ToFloat32(base64: string): Float32Array {
  if (!base64) return new Float32Array(0);
  const binary =
    typeof atob === 'function'
      ? atob(base64)
      : Buffer.from(base64, 'base64').toString('binary');
  const byteLength = binary.length;
  const sampleCount = Math.floor(byteLength / 2);
  const float32 = new Float32Array(sampleCount);

  for (let i = 0; i < sampleCount; i++) {
    const low = binary.charCodeAt(i * 2);
    const high = binary.charCodeAt(i * 2 + 1);
    let sample = (high << 8) | low;
    if (sample >= 0x8000) sample -= 0x10000;
    float32[i] = sample / 32768;
  }

  return float32;
}

export function encodeFloat32ToPcm16Base64(input: Float32Array): string {
  const bytes = new Uint8Array(input.length * 2);
  for (let i = 0; i < input.length; i++) {
    const clamped = Math.max(-1, Math.min(1, input[i]));
    const int16 = clamped < 0 ? Math.round(clamped * 0x8000) : Math.round(clamped * 0x7fff);
    bytes[i * 2] = int16 & 0xff;
    bytes[i * 2 + 1] = (int16 >> 8) & 0xff;
  }

  if (typeof btoa === 'function') {
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }
  return Buffer.from(bytes).toString('base64');
}

export function computeNextChunkStartTime(
  currentTime: number,
  nextStartTime: number,
  chunkDurationSeconds: number,
  lookaheadSeconds = 0.025
): { startAt: number; nextAfter: number } {
  const safeDuration = Math.max(0, chunkDurationSeconds);
  const startAt = Math.max(currentTime + lookaheadSeconds, nextStartTime);
  return {
    startAt,
    nextAfter: startAt + safeDuration,
  };
}
