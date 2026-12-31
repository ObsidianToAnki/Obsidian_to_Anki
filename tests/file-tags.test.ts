// Run with ts-node -P tsconfig.json -O '{"module":"CommonJS","esModuleInterop":true}' tests/file-tags.test.ts
import { deepStrictEqual } from 'node:assert'
import { test } from 'node:test'
import { AllFile } from '../src/file'
import { FileData } from '../src/interfaces/settings-interface'

function addNoteTags(markdown: string, defaultTag = 'Obsidian_to_Anki') {
    const data: FileData = {
        fields_dict: { Basic: ['Front', 'Back'] },
        custom_regexps: { Basic: '^Q: (.*)\\nA: (.*)' },
        file_link_fields: {}, context_fields: {}, EXISTING_IDS: [], vault_name: 'test',
        template: {
            deckName: 'Default', modelName: '', fields: {}, tags: [defaultTag],
            options: { allowDuplicate: false, duplicateScope: 'deck' }
        },
        FROZEN_REGEXP: /^FROZEN - (.*?):\n(.+)/gm,
        DECK_REGEXP: /^TARGET DECK: (.*)/m,
        TAG_REGEXP: /^FILE TAGS: (.*)/m,
        NOTE_REGEXP: /^START\n([\s\S]*?\n)END/gm,
        INLINE_REGEXP: /STARTI(.*?)ENDI/g,
        EMPTY_REGEXP: /DELETE ID: (\d+)/g,
        curly_cloze: false, highlights_to_cloze: false, comment: false,
        add_context: false, add_obs_tags: false
    }
    const file = new AllFile(markdown, 'test.md', '', data, {})
    file.scanFile()
    return file.getAddNotes().params.actions.map(action => action.params.note.tags)
}

const cards = 'START\nBasic\nFront\nBack: Back\nEND\nSTARTI [Basic] Inline Back: Back ENDI\nQ: Regex\nA: Back'

test('standard, inline and regex notes without FILE TAGS keep only the default tag', () => {
    deepStrictEqual(addNoteTags('TARGET DECK: My Deck\n' + cards),
        [['Obsidian_to_Anki'], ['Obsidian_to_Anki'], ['Obsidian_to_Anki']])
})

test('blank tags are omitted without changing the order of the other tags', () => {
    const markdown = 'FILE TAGS:  one  two  \nSTART\nBasic\nFront\nBack: Back\nTags: local  tag\nEND'
    deepStrictEqual(addNoteTags(markdown, ''), [['local', 'tag', 'one', 'two']])
})
