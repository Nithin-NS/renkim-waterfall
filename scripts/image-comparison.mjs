export function equivalentRamp(a, b) {
  const background = [244, 248, 251]
  let error = 0
  let intersection = 0
  let union = 0
  for (let i = 0; i < a.length; i += 4) {
    let aContrast = 0
    let bContrast = 0
    for (let c = 0; c < 3; c++) {
      const left = (a[i + c] * a[i + 3] + background[c] * (255 - a[i + 3])) / 255
      const right = (b[i + c] * b[i + 3] + background[c] * (255 - b[i + 3])) / 255
      error += Math.abs(left - right)
      aContrast = Math.max(aContrast, Math.abs(left - background[c]))
      bContrast = Math.max(bContrast, Math.abs(right - background[c]))
    }
    if (aContrast > 25 || bContrast > 25) union++
    if (aContrast > 25 && bContrast > 25) intersection++
  }
  return { mae: error / (a.length / 4 * 3), overlap: union ? intersection / union : 1 }
}
