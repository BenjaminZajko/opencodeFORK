// Since 2.0.0 the packages are built and tested in the private source repository, and only the
// finished files are published. The public record then carries the hash of each file.
// This file is public too (the daily check there uses it), so it names nothing private.
export const publicRepository = 'BenjaminZajko/opencodeFORK'
export const nativeTargets = ['darwin-arm64', 'darwin-x64-baseline', 'windows-x64-baseline', 'windows-arm64', 'linux-x64-baseline', 'linux-arm64', 'linux-x64-baseline-musl', 'linux-arm64-musl']

/** Everything the public record itself has to say. The draft check and the public check ask the same. */
export function completeRecord(record, tag) {
  return record?.repository === publicRepository && record.tag === tag && record.nativeTestsPassed === true &&
    /^[a-f0-9]{40}$/.test(record.commit ?? '') && Number.isSafeInteger(record.runID) && record.runID > 0 &&
    Array.isArray(record.targets) && nativeTargets.every((target) => record.targets.includes(target))
}

/** From 2.0.0 on this is no choice of the record: leaving `builder` out must not select the older, looser checks. */
export function builtPrivately(record) {
  if (record?.builder === 'private') return true
  if (Number(/^v?(\d+)\./.exec(record?.tag ?? '')?.[1] ?? 2) >= 2) throw Error('A release from 2.0.0 on needs the record of the private build.')
  return false
}

/** Every published file except the record itself is one the private build made, and none of its files is missing. */
export function matchesPrivateBuild(assets, record) {
  const published = assets.filter((asset) => asset.name !== 'release-verification.json')
  const expected = record.assets ?? {}
  return published.length > 0 && published.length === Object.keys(expected).length &&
    published.every((asset) => /^[a-f0-9]{64}$/.test(expected[asset.name] ?? '') && asset.digest === `sha256:${expected[asset.name]}`)
}
