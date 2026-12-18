const files = { DeepSeek: 'DeepSeek.ico', GPT: 'GPT.webp', Claude: 'Claude.png' }
export const icons = {}
for (const name of Object.keys(files)) {
  if (typeof Image === 'undefined') continue
  const image = new Image()
  image.src = new URL('../assets/icons/' + files[name], import.meta.url)
  image.alt = ''
  image.onerror = () => { image.hidden = true }
  icons[name] = image
}