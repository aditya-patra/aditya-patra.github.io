//# sourceMappingURL=data.mjs.map
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import {
  storageGet as storage_get,
  storageSet as storage_set,
  promptDrawingName as prompt_drawing_name,
} from "./data_ffi.mjs";
import * as $examples from "./examples.mjs";
import {
  Ok,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
} from "./gleam.mjs";

export { prompt_drawing_name, storage_get, storage_set };

export class Library extends $CustomType {
  constructor(drawings, selected) {
    super();
    this.drawings = drawings;
    this.selected = selected;
  }
}
export const Library$Library = (drawings, selected) =>
  new Library(drawings, selected);
export const Library$isLibrary = (value) => value instanceof Library;
export const Library$Library$drawings = (value) => value.drawings;
export const Library$Library$0 = (value) => value.drawings;
export const Library$Library$selected = (value) => value.selected;
export const Library$Library$1 = (value) => value.selected;

const us = "\u{1F}";

const rs = "\u{1E}";

const storage_key = "animator_library";

/**
 * Restore the library from localStorage, or fall back to the examples.
 */
export function load() {
  let stored = $result.unwrap(storage_get(storage_key), "");
  let _block;
  let $ = $string.split(stored, rs);
  if ($ instanceof $Empty) {
    _block = new Library($List$Empty$const, "");
  } else {
    let selected = $.head;
    let records = $.tail;
    _block = new Library(
      $list.filter_map(
        records,
        (record) => { return $string.split_once(record, us); },
      ),
      selected,
    );
  }
  let parsed = _block;
  let _block$1;
  let $1 = parsed.drawings;
  if ($1 instanceof $Empty) {
    _block$1 = $examples.all;
  } else {
    _block$1 = $1;
  }
  let drawings = _block$1;
  let _block$2;
  let $2 = $list.key_find(drawings, parsed.selected);
  if ($2 instanceof Ok) {
    _block$2 = parsed.selected;
  } else {
    if (drawings instanceof $Empty) {
      _block$2 = "";
    } else {
      let name = drawings.head[0];
      _block$2 = name;
    }
  }
  let selected = _block$2;
  return new Library(drawings, selected);
}

/**
 * Write the whole library (and which drawing is open) to localStorage.
 */
export function save(library) {
  let records = $list.map(
    library.drawings,
    (drawing) => { return (drawing[0] + us) + drawing[1]; },
  );
  return storage_set(
    storage_key,
    $string.join(listPrepend(library.selected, records), rs),
  );
}

/**
 * The source of the named drawing, or "" if there is none.
 */
export function source_of(library, name) {
  return $result.unwrap($list.key_find(library.drawings, name), "");
}

/**
 * Replace the source of the named drawing.
 */
export function set_source(library, name, source) {
  return new Library(
    $list.map(
      library.drawings,
      (drawing) => {
        let $ = drawing[0] === name;
        if ($) {
          return [name, source];
        } else {
          return drawing;
        }
      },
    ),
    library.selected,
  );
}

/**
 * Add a new drawing (unless the name already exists) and select it.
 */
export function add_drawing(library, name, source) {
  let $ = $list.key_find(library.drawings, name);
  if ($ instanceof Ok) {
    return new Library(library.drawings, name);
  } else {
    return new Library(
      $list.append(
        library.drawings,
        listPrepend([name, source], $List$Empty$const),
      ),
      name,
    );
  }
}
