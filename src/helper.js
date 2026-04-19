export function checkHeading(str) {
  return /^(\*)(\*)(.*)\*$/.test(str)
}

export function replayceHeadingStars(str) {
  return str.replace(/^(\*)(\*)|(\*)$/g, "")
}

