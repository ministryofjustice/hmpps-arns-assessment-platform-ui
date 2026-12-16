/**
 * Prettier plugin that keeps two pieces of hand-written layout Prettier would otherwise discard:
 *
 *  - blank lines at the start and end of a block, e.g. after `{` / `(` / `[` and before `}` / `)` / `]`
 *  - method chains split across lines, e.g.
 *
 *      builder
 *        .withGoals(currentGoals(1))
 *        .withAgreementStatus('AGREED')
 *
 *    A chain call is kept on its own line only if it starts a line in the source. To let Prettier
 *    lay out a particular chain, put a `// no-preserve` comment on the line above it.
 *
 * It works on source text: marker comments are inserted where the layout should survive (Prettier
 * never joins a line that ends in a comment), the code is formatted with Prettier's own parser, and
 * the markers are removed. This is regex-based, so in rare cases (e.g. lines inside template
 * literals that look like chain calls) the result can differ from what you wrote.
 *
 * Multi-line `return` and arrow function values are also left unwrapped, without the parentheses Prettier adds.
 *
 * Ported from the `preserveFirstBlankLine`, `preserveLastBlankLine`, `preserveDotChain` and `returnParentheses` options of
 * @yikes2000/prettier-plugin-merge-extras 0.7.3-extras.2 (MIT, https://github.com/yikes2000/prettier-plugin-merge).
 */
import { format } from 'prettier'
import { parsers as babelParsers } from 'prettier/plugins/babel'
import { parsers as typescriptParsers } from 'prettier/plugins/typescript'

const AST_FORMAT = 'preserve-lines-ast'

const BR = '//__BR__'
const DOT = '//__DOT__'
const NO_PRESERVE = '// no-preserve'

// A line ending in an opening character, followed by one or more blank lines
const RE_OPEN_BLANK_LINE = /([{[(=:|&]\s*\n)(?:\s*\n)+/g
// One or more blank lines followed by a closing character
const RE_CLOSE_BLANK_LINE = /(?<=\n)(?:\s*\n)+(\s*[}\])])/g
const RE_BR_LINE = new RegExp(`[ ]*${BR}$`, 'mg')

// A line starting with `.method(` or `.property.`
const RE_DOT_CHAIN_METHOD = /^(\s*\.[a-z_]\w*[(.])/gim
const RE_DOT_LINE = new RegExp(`[ \\t]*${DOT}\\n`, 'g')
const RE_DOT_NO_PRESERVE = new RegExp(`(${NO_PRESERVE}\\n(?:[ \\t]*[^\\n]+\\n)+?)${DOT}\\n`, 'g')
// A chain call that Prettier moved onto its own line after a preserved one: join it back up
const RE_CONCAT_DOTS = new RegExp(
  `(${DOT}\\n[ \\t]*\\.[^\\n]+(?:\\n[^\\n]+)*?(?:\\n[^\\n]*)?\\))\\n[ \\t]*(\\.[^\\n]+)`,
  'g',
)
// A chain call that Prettier moved onto its own line before the first preserved one: join it back up
const RE_CONCAT_DOTS_BEFORE = new RegExp(
  `(?<=^|\\n)([ \\t]*[^\\./ \\t][^\\n]+)\\n[ \\t]*(\\.[^\\n]+\\n)(?=(?:[ \\t]*\\.[^\\n]+\\n)*[ \\t]*${DOT})`,
)

/** Replaces until the pattern no longer matches, for patterns whose matches can overlap */
const replaceAll = (code, pattern, replacement) => {
  let result = code
  while (result.match(pattern)) {
    result = result.replace(pattern, replacement)
  }
  return result
}

const addMarkers = code => {
  let result = code
  result = result.replace(RE_OPEN_BLANK_LINE, `$1${BR}\n`)
  result = result.replace(RE_CLOSE_BLANK_LINE, `${BR}\n$1`)
  result = result.replace(RE_DOT_CHAIN_METHOD, `${DOT}\n$1`)
  result = replaceAll(result, RE_DOT_NO_PRESERVE, '$1')
  return result
}

const removeMarkers = code => {
  let result = code
  // Removing a blank-line marker leaves its now-empty line behind, which is the blank line we wanted
  result = result.replace(RE_BR_LINE, '')
  result = replaceAll(result, RE_CONCAT_DOTS, '$1$2')
  result = replaceAll(result, RE_CONCAT_DOTS_BEFORE, '$1$2')
  result = result.replace(RE_DOT_LINE, '')
  return result
}

// A line ending in `return (` or `... => (`, where the parenthesised value continues on the next line
const RE_RETURN_OR_ARROW_FN_PAREN =
  /^(?<INDENT>[ \t]*)(?<RETURN_OR_ARROW_FN>return|[a-zA-Z_][^\n]+\s*=>)[ \t]*\([ \t]*\n[ \t]*/
const RE_HAS_RETURN_OR_ARROW_FN_PAREN = /(?:^|(?<=\n))\s*(?:return|[a-zA-Z_][^\n]+\s*=>)\s+\(\s*\n/
const RE_INDENT = /^(?<INDENT>[ \t]*)/

/**
 * Prettier wraps a multi-line `return` or arrow function value in parentheses, e.g. a chain kept on
 * separate lines, because the markers are comments:
 *
 *     return (
 *       request(app)
 *         .get('/')
 *     )
 *
 * This removes the parentheses and dedents the value, giving `return request(app)` with `.get('/')`
 * indented once beneath it.
 */
const stripReturnParentheses = (code, semi) => {
  let lines = code.split(/(?<=\n)/)
  const linesDone = []

  while (lines.length > 0) {
    let match = null
    while (lines.length > 0 && !(match = lines[0].match(RE_RETURN_OR_ARROW_FN_PAREN))) {
      linesDone.push(lines.shift())
    }
    if (lines.length === 0) {
      break
    }

    const indent = match.groups.INDENT
    const indentMoreRE = new RegExp(`^(?:${indent}[ \\t]+\\S|${indent}[ \\t]+\\n)`)
    const endReturnRE = new RegExp(`^${indent}\\);?\n`)
    const returnBlock = [lines.shift()]
    while (lines.length > 0 && (indentMoreRE.test(lines[0]) || endReturnRE.test(lines[0]))) {
      returnBlock.push(lines.shift())
      if (endReturnRE.test(returnBlock[returnBlock.length - 1])) {
        break
      }
    }

    if (endReturnRE.test(returnBlock[returnBlock.length - 1])) {
      linesDone.push(stripOuterParentheses(returnBlock, semi))
    } else {
      linesDone.push(returnBlock.shift())
      lines = [...returnBlock, ...lines]
    }
  }

  return linesDone.join('')
}

const stripOuterParentheses = (block, semi) => {
  if (block.length <= 2) {
    return block.join('')
  }

  let returnBlock = [...block]
  const outerIndent = returnBlock[0].match(RE_INDENT).groups.INDENT
  const innerIndent = returnBlock[1].match(RE_INDENT).groups.INDENT
  const innerFirstLastLine = returnBlock[1] + returnBlock[returnBlock.length - 2].replace(/^\s+/, '')
  const shouldDedent = innerFirstLastLine.match(/\(\n\)|\{\n\}|\[\n\]|>\n</) || returnBlock[2].match(/^\s*\./)

  const firstLine = returnBlock.splice(0, 2).join('').replace(RE_RETURN_OR_ARROW_FN_PAREN, '$1$2 ')
  returnBlock.splice(returnBlock.length - 1, 1)
  if (semi) {
    returnBlock.push((returnBlock.pop() || '').replace(/(?<!;)\n$/, ';\n'))
  }
  if (shouldDedent) {
    returnBlock = returnBlock.map(line => line.replace(new RegExp(`^${innerIndent}`), outerIndent))
  }

  return stripReturnParentheses([firstLine, ...returnBlock].join(''), semi)
}

const postprocess = (code, options) => {
  const result = removeMarkers(code)
  return RE_HAS_RETURN_OR_ARROW_FN_PAREN.test(result) ? stripReturnParentheses(result, options.semi) : result
}

const formatWithBuiltInParser = async (code, options) => {
  // An empty plugin list leaves only Prettier's built-in parsers, so this plugin isn't re-entered
  const formatOptions = {
    ...options,
    plugins: [],
    rangeStart: 0,
    rangeEnd: Infinity,
    cursorOffset: -1,
    endOfLine: 'lf',
  }

  // Code blocks in Markdown are formatted as a block, so the result fits back into the document
  if (options.parentParser === 'markdown' || options.parentParser === 'mdx') {
    const blockStart = `\`\`\`${options.parser === 'typescript' ? 'ts' : 'js'}\n`
    const blockEnd = '\n```'
    const formattedBlock = await format(`${blockStart}${code}${blockEnd}`, {
      ...formatOptions,
      parser: options.parentParser,
      parentParser: undefined,
    })
    return formattedBlock.trim().slice(blockStart.length, -blockEnd.length)
  }

  return format(code, formatOptions)
}

const preserveLinesParser = builtInParser => ({
  ...builtInParser,
  astFormat: AST_FORMAT,
  parse: async (text, options) => {
    const formatted = await formatWithBuiltInParser(addMarkers(text), options)
    return { type: 'FormattedText', body: postprocess(formatted, options) }
  },
})

export const parsers = {
  babel: preserveLinesParser(babelParsers.babel),
  typescript: preserveLinesParser(typescriptParsers.typescript),
}

export const printers = {
  [AST_FORMAT]: {
    print: path => path.node.body,
  },
}
