//// The library of saved drawings. A drawing is a name and the source of its draw
//// function.

import examples
import gleam/list
import gleam/result
import gleam/string

// ── localStorage (data_ffi.mjs) ───────────────────────────────────────────────

/// The string stored in localStorage under key, or an Error if there isn't one.
@external(javascript, "./data_ffi.mjs", "storageGet")
pub fn storage_get(key: String) -> Result(String, Nil)

/// Store value in localStorage under key, replacing anything already there. If that
/// isn't possible, this logs the reason to the browser console.
@external(javascript, "./data_ffi.mjs", "storageSet")
pub fn storage_set(key: String, value: String) -> Nil

// ── The new-drawing prompt (data_ffi.mjs) ─────────────────────────────────────

/// Prompt the user to name a new drawing; "" (empty string) means they
/// cancelled or left it blank.
@external(javascript, "./data_ffi.mjs", "promptDrawingName")
pub fn prompt_drawing_name() -> String

// ── The library ───────────────────────────────────────────────────────────────

// Everything lives under one localStorage key. The code is stored as raw text
// (not escaped JSON), so what the user typed appears verbatim in storage.
const storage_key = "animator_library"

// Record separator (between records) and unit separator (between name and code).
const rs = "\u{1E}"

const us = "\u{1F}"

/// All saved drawings as #(name, source), plus the name of the open drawing.
pub type Library {
  Library(drawings: List(#(String, String)), selected: String)
}

/// Restore the library from localStorage, or fall back to the examples.
pub fn load() -> Library {
  let stored = result.unwrap(storage_get(storage_key), "")
  let parsed = case string.split(stored, rs) {
    [selected, ..records] ->
      Library(
        drawings: list.filter_map(records, fn(record) {
          string.split_once(record, us)
        }),
        selected: selected,
      )
    [] -> Library(drawings: [], selected: "")
  }
  let drawings = case parsed.drawings {
    [] -> examples.all
    drawings -> drawings
  }
  let selected = case list.key_find(drawings, parsed.selected) {
    Ok(_) -> parsed.selected
    Error(_) ->
      case drawings {
        [#(name, _), ..] -> name
        [] -> ""
      }
  }
  Library(drawings: drawings, selected: selected)
}

/// Write the whole library (and which drawing is open) to localStorage.
pub fn save(library: Library) -> Nil {
  let records =
    list.map(library.drawings, fn(drawing) { drawing.0 <> us <> drawing.1 })
  storage_set(storage_key, string.join([library.selected, ..records], rs))
}

/// The source of the named drawing, or "" if there is none.
pub fn source_of(library: Library, name: String) -> String {
  result.unwrap(list.key_find(library.drawings, name), "")
}

/// Replace the source of the named drawing.
pub fn set_source(library: Library, name: String, source: String) -> Library {
  Library(
    ..library,
    drawings: list.map(library.drawings, fn(drawing) {
      case drawing.0 == name {
        True -> #(name, source)
        False -> drawing
      }
    }),
  )
}

/// Add a new drawing (unless the name already exists) and select it.
pub fn add_drawing(library: Library, name: String, source: String) -> Library {
  case list.key_find(library.drawings, name) {
    Ok(_) -> Library(..library, selected: name)
    Error(_) ->
      Library(
        drawings: list.append(library.drawings, [#(name, source)]),
        selected: name,
      )
  }
}
