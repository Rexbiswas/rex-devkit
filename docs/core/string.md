# String Utilities (`@rexbiswas/devkit/core`)

Unicode-aware string manipulation and formatting helpers.

---

## `capitalize(str, lowerRest?)`

Capitalizes the first Unicode code point. Lowercases remaining characters by default (`lowerRest = true`).

- **Import:** `import { capitalize } from '@rexbiswas/devkit';`
- **Parameters:** `str: string`, `lowerRest?: boolean`
- **Return Type:** `string`
- **Edge Cases / Errors:** Returns `""` for empty string; throws `TypeError` for non-string input.

```ts
import { capitalize } from '@rexbiswas/devkit';

capitalize('hELLO'); // 'Hello'
```

---

## `camelCase(str)`

Converts a string to `camelCase`.

- **Import:** `import { camelCase } from '@rexbiswas/devkit';`
- **Parameters:** `str: string`
- **Return Type:** `string`
- **Edge Cases / Errors:** Returns `""` for empty or whitespace-only strings; throws `TypeError` for non-string input.

```ts
import { camelCase } from '@rexbiswas/devkit';

camelCase('hello-world_test'); // 'helloWorldTest'
```

---

## `kebabCase(str)`

Converts a string to `kebab-case`.

- **Import:** `import { kebabCase } from '@rexbiswas/devkit';`
- **Parameters:** `str: string`
- **Return Type:** `string`
- **Edge Cases / Errors:** Returns `""` for empty/whitespace-only strings; throws `TypeError` for non-string input.

```ts
import { kebabCase } from '@rexbiswas/devkit';

kebabCase('helloWorld'); // 'hello-world'
```

---

## `snakeCase(str)`

Converts a string to `snake_case`.

- **Import:** `import { snakeCase } from '@rexbiswas/devkit';`
- **Parameters:** `str: string`
- **Return Type:** `string`
- **Edge Cases / Errors:** Returns `""` for empty/whitespace-only strings; throws `TypeError` for non-string input.

```ts
import { snakeCase } from '@rexbiswas/devkit';

snakeCase('helloWorld'); // 'hello_world'
```

---

## `slugify(str, separator?)`

Generates a predictable URL slug using NFKD normalization and diacritic removal.

- **Import:** `import { slugify } from '@rexbiswas/devkit';`
- **Parameters:** `str: string`, `separator?: string` (default `'-'`)
- **Return Type:** `string`
- **Edge Cases / Errors:** Throws `TypeError` for non-string input or empty `separator`.

```ts
import { slugify } from '@rexbiswas/devkit';

slugify('Crème Brûlée & Café'); // 'creme-brulee-cafe'
```

---

## `truncate(str, maxLength, suffix?)`

Truncates a string to at most `maxLength` Unicode code points, appending `suffix` (default `'...'`).

- **Import:** `import { truncate } from '@rexbiswas/devkit';`
- **Parameters:** `str: string`, `maxLength: number`, `suffix?: string`
- **Return Type:** `string`
- **Edge Cases / Errors:** Throws `TypeError` for non-string `str`/`suffix`, and `RangeError` for negative or non-integer `maxLength`.

```ts
import { truncate } from '@rexbiswas/devkit';

truncate('Hello World', 8); // 'Hello...'
```

---

## `reverse(str)`

Reverses a string by Unicode code points without corrupting surrogate pairs.

- **Import:** `import { reverse } from '@rexbiswas/devkit';`
- **Parameters:** `str: string`
- **Return Type:** `string`
- **Edge Cases / Errors:** Returns `""` for empty string; throws `TypeError` for non-string input.

```ts
import { reverse } from '@rexbiswas/devkit';

reverse('🚀abc'); // 'cba🚀'
```

---

## `wordCount(str)`

Counts whitespace-delimited words in a string.

- **Import:** `import { wordCount } from '@rexbiswas/devkit';`
- **Parameters:** `str: string`
- **Return Type:** `number`
- **Edge Cases / Errors:** Returns `0` for empty/whitespace-only strings; throws `TypeError` for non-string input.

```ts
import { wordCount } from '@rexbiswas/devkit';

wordCount('hello world'); // 2
```

---

## `escapeHTML(str)`

Escapes `&`, `<`, `>`, `"`, and `'` into HTML entities. **Note:** HTML entity escaping is not complete XSS protection for unsafe contexts like `javascript:` URLs or unquoted attributes.

- **Import:** `import { escapeHTML } from '@rexbiswas/devkit';`
- **Parameters:** `str: string`
- **Return Type:** `string`
- **Edge Cases / Errors:** Throws `TypeError` for non-string input.

```ts
import { escapeHTML } from '@rexbiswas/devkit';

escapeHTML('<b>Hi</b>'); // '&lt;b&gt;Hi&lt;/b&gt;'
```

---

## `removeWhitespace(str)`

Removes all whitespace characters from a string.

- **Import:** `import { removeWhitespace } from '@rexbiswas/devkit';`
- **Parameters:** `str: string`
- **Return Type:** `string`
- **Edge Cases / Errors:** Throws `TypeError` for non-string input.

```ts
import { removeWhitespace } from '@rexbiswas/devkit';

removeWhitespace(' a \n b '); // 'ab'
```
