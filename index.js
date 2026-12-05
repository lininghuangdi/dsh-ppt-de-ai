/**
 * DeepSeek Harness (dsh) bundle entry for `dsh-ppt-de-ai` — the `ppt-去ai味`
 * skill.
 *
 * Registers every packaged `skills/<name>/SKILL.md` bundle in this repository
 * on `ctx.skills`, so the skill ships with the profile and is model-invocable
 * as soon as the bundle is installed, instead of having to be copied into
 * `~/.dsh/skills` by hand.
 *
 * The provider re-reads the skill files on every discovery/load, so editing a
 * SKILL.md body is picked up without restarting the harness (the same behavior
 * as the shipped local filesystem provider). It has no runtime dependencies:
 * the YAML front matter used by a skill is a handful of scalar keys, and the
 * parser below only accepts exactly those.
 *
 * @module dsh-ppt-de-ai
 */

import { readdirSync, readFileSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Same rank as packaged dsh skill providers (`BUNDLED_SKILL_RANK` in `@deepseek-ai/dsh-skill`). */
const BUNDLED_SKILL_RANK = 600
/** Skill names are kebab-case, matching the grammar in `@deepseek-ai/dsh-skill`. */
const SKILL_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const PROVIDER_NAME = 'dsh-ppt-de-ai'
const SKILLS_ROOT = fileURLToPath(new URL('./skills/', import.meta.url))

/** Cordis plugin name. */
export const name = 'dsh-ppt-de-ai'
/** The skill registry service this provider publishes into. */
export const inject = ['skills']

/**
 * Register the packaged skill directory as one `ctx.skills` provider.
 * @param {import('@deepseek-ai/cordis').Context} ctx
 */
export function apply(ctx) {
  // Fail loudly at mount time rather than serving an empty catalog later.
  if (loadSkillsSync().length === 0) {
    throw new Error(`dsh-ppt-de-ai: no SKILL.md bundles found under ${SKILLS_ROOT}`)
  }
  ctx.skills.registerProvider(() => ({
    name: PROVIDER_NAME,
    async list(options) {
      throwIfAborted(options?.signal)
      const listed = await loadSkills(options?.signal)
      throwIfAborted(options?.signal)
      return listed.map(toCandidate)
    },
    async get(candidate, options) {
      throwIfAborted(options?.signal)
      const listed = await loadSkills(options?.signal)
      const skill = listed.find((entry) => entry.name === candidate.name)
      return skill === undefined ? undefined : toDefinition(skill)
    },
  }))
}

/**
 * Read every `skills/<name>/SKILL.md` bundle from disk on each discovery.
 * @param {AbortSignal} [signal]
 */
async function loadSkills(signal) {
  const entries = await readdir(SKILLS_ROOT, { withFileTypes: true })
  const skills = []
  for (const entry of entries) {
    if (!entry.isDirectory() && !entry.isSymbolicLink()) continue
    throwIfAborted(signal)
    const directory = join(SKILLS_ROOT, entry.name)
    skills.push(parseSkill(await readFile(join(directory, 'SKILL.md'), 'utf8'), directory))
  }
  return sortSkills(skills)
}

/** Synchronous twin of {@link loadSkills}, used once at mount time. */
function loadSkillsSync() {
  const entries = readdirSync(SKILLS_ROOT, { withFileTypes: true })
  const skills = []
  for (const entry of entries) {
    if (!entry.isDirectory() && !entry.isSymbolicLink()) continue
    const directory = join(SKILLS_ROOT, entry.name)
    skills.push(parseSkill(readFileSync(join(directory, 'SKILL.md'), 'utf8'), directory))
  }
  return sortSkills(skills)
}

/**
 * Parse one SKILL.md into the shape `ctx.skills` candidates and definitions
 * are projected from.
 * @param {string} raw - the file contents.
 * @param {string} directory - the skill bundle directory, used as its resource base.
 */
function parseSkill(raw, directory) {
  const parsed = parseFrontmatter(raw)
  if (parsed === undefined) {
    throw new Error(`dsh-ppt-de-ai: ${join(directory, 'SKILL.md')} is missing YAML frontmatter`)
  }
  const skillName = stringField(parsed, 'name')
  const description = stringField(parsed, 'description')
  if (skillName === undefined || description === undefined) {
    throw new Error(`dsh-ppt-de-ai: ${join(directory, 'SKILL.md')} frontmatter requires name and description`)
  }
  if (!SKILL_NAME.test(skillName)) {
    throw new Error(`dsh-ppt-de-ai: invalid skill name "${skillName}" (kebab-case ASCII only)`)
  }
  return {
    name: skillName,
    description,
    // Same frontmatter keys the shipped local provider reads; both default to true.
    invocation: {
      modelInvocable: parsed['disable-model-invocation'] !== true,
      userInvocable: parsed['user-invocable'] !== false,
    },
    provider: PROVIDER_NAME,
    source: 'bundled',
    resourceBase: { kind: 'directory', path: directory },
    rank: BUNDLED_SKILL_RANK,
    locator: join(directory, 'SKILL.md'),
    path: join(directory, 'SKILL.md'),
    content: parsed.body.trim(),
  }
}

/** Reject duplicate and out-of-order skill names early. */
function sortSkills(skills) {
  const names = new Set()
  for (const skill of skills) {
    if (names.has(skill.name)) {
      throw new Error(`dsh-ppt-de-ai: duplicate skill name "${skill.name}"`)
    }
    names.add(skill.name)
  }
  return [...skills].sort((left, right) => left.name.localeCompare(right.name))
}

function toCandidate(skill) {
  return {
    name: skill.name,
    description: skill.description,
    invocation: skill.invocation,
    provider: skill.provider,
    source: skill.source,
    resourceBase: skill.resourceBase,
    rank: skill.rank,
    locator: skill.locator,
    path: skill.path,
  }
}

function toDefinition(skill) {
  return {
    name: skill.name,
    description: skill.description,
    invocation: skill.invocation,
    provider: skill.provider,
    source: skill.source,
    resourceBase: skill.resourceBase,
    path: skill.path,
    content: skill.content,
  }
}

/**
 * Split a leading `---` fenced block from the Markdown body and parse its
 * scalar keys. Only what a skill header uses is supported: `key: scalar`,
 * optionally single- or double-quoted, plus `true`/`false`.
 * @param {string} raw
 * @returns {Record<string, unknown> | undefined}
 */
function parseFrontmatter(raw) {
  const firstLineEnd = raw.indexOf('\n')
  if (firstLineEnd < 0) return undefined
  if (raw.slice(0, firstLineEnd).replace(/\r$/, '') !== '---') return undefined
  const closing = findClosingFence(raw, firstLineEnd + 1)
  if (closing === undefined) return undefined
  const data = parseScalarBlock(raw.slice(firstLineEnd + 1, closing.start))
  const body = raw.slice(closing.bodyStart)
  return { ...data, body }
}

/** Locate the closing `---` fence line. */
function findClosingFence(raw, start) {
  let lineStart = start
  while (lineStart <= raw.length) {
    const nextNewline = raw.indexOf('\n', lineStart)
    const lineEnd = nextNewline < 0 ? raw.length : nextNewline
    if (raw.slice(lineStart, lineEnd).replace(/\r$/, '') === '---') {
      return { start: lineStart, bodyStart: nextNewline < 0 ? raw.length : nextNewline + 1 }
    }
    if (nextNewline < 0) return undefined
    lineStart = nextNewline + 1
  }
  return undefined
}

/** Parse `key: value` lines, skipping comments and blank lines. */
function parseScalarBlock(block) {
  const data = {}
  for (const line of block.split('\n')) {
    const trimmed = line.replace(/\r$/, '').trim()
    if (trimmed.length === 0 || trimmed.startsWith('#')) continue
    const separator = trimmed.indexOf(':')
    if (separator <= 0) continue
    const key = trimmed.slice(0, separator).trim()
    const value = unquote(trimmed.slice(separator + 1).trim())
    if (value === 'true') data[key] = true
    else if (value === 'false') data[key] = false
    else if (value.length > 0) data[key] = value
  }
  return data
}

/** Strip one matching pair of quotes, if present. */
function unquote(value) {
  if (value.length >= 2) {
    const first = value[0]
    const last = value[value.length - 1]
    if ((first === '"' && last === '"') || (first === "'" && last === "'")) {
      return value.slice(1, -1)
    }
  }
  return value
}

function stringField(data, key) {
  const value = data[key]
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

function throwIfAborted(signal) {
  if (signal?.aborted) throw signal.reason ?? new Error('aborted')
}
