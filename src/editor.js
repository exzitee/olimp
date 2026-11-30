import { basicSetup, EditorView } from 'codemirror';
import { cpp } from '@codemirror/lang-cpp';
import { python } from '@codemirror/lang-python';
import { EditorState } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import { HighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { codeLimit, languageNames } from './languages.js';

const editorTone = EditorView.theme({
  '&': { height: '100%', color: '#eadcff', background: '#15121c' },
  '&.cm-focused': { outline: '2px solid #b992f0', outlineOffset: '-2px' },
  '.cm-content, .cm-gutters': { fontFamily: 'var(--mono)', fontSize: '12.5px', lineHeight: '1.65' },
  '.cm-content, .cm-gutters .cm-gutter': { paddingBlock: '10px' },
  '.cm-gutters': { background: '#191521', color: '#9787a8', borderColor: '#392f45' },
  '.cm-activeLineGutter, .cm-activeLine': { background: '#251e31' },
  '.cm-line': { paddingInline: '9px' },
  '.cm-cursor, .cm-dropCursor': { borderLeftColor: '#f2e5ff' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { background: '#503966' },
  '.cm-matchingBracket': { color: '#90e0c0', background: '#234039' },
  '.cm-tooltip': { background: '#221b2c', borderColor: '#4c3b60' },
  '.cm-panels': { background: '#221b2c', color: '#eadcff' },
}, { dark: true });

const syntax = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.modifier], color: '#d8acf9' },
  { tag: [tags.string, tags.character], color: '#95dbb9' },
  { tag: [tags.number, tags.bool], color: '#fac8a4' },
  { tag: [tags.typeName, tags.className, tags.standard(tags.variableName)], color: '#93d1f2' },
  { tag: [tags.meta, tags.processingInstruction], color: '#ebbd8c' },
  { tag: tags.comment, color: '#a296b0', fontStyle: 'italic' },
]);

export function mountEditor(parent, { code, language, onChange, onRun }) {
  return new EditorView({
    parent, doc: code,
    extensions: [
      keymap.of([{ key: 'Mod-Enter', run: () => { onRun(); return true; } }]),
      basicSetup, language === 'cpp' ? cpp() : python(), editorTone, syntaxHighlighting(syntax),
      indentUnit.of('    '), EditorState.tabSize.of(4),
      EditorView.contentAttributes.of({ 'aria-label': `Код · ${languageNames[language]}`, 'aria-keyshortcuts': 'Control+Enter Meta+Enter', spellcheck: 'false', autocapitalize: 'off', autocorrect: 'off', autocomplete: 'off' }),
      EditorState.changeFilter.of(transaction => transaction.newDoc.length <= codeLimit),
      EditorView.updateListener.of(update => { if (update.docChanged) onChange(update.state.doc.toString()); }),
    ],
  });
}
