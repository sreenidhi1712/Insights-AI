

export function systemMessage(content: string) {
  return { role: 'system' as const, content };
}

export function humanMessage(content: string) {
  return { role: 'user' as const, content };
}

